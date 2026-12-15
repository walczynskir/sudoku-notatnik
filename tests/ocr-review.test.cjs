const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
test('OCR success scrolls the shared window body and focuses the review heading', () => {
 const source = fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8');
 const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
 const ids = ['image-source', 'ocr-review', 'apply-image', 'edit-image-crop', 'recognize', 'ocr-review-title'];
 const elements = Object.fromEntries(ids.map(id => [id, { hidden: true, open: true }]));
 const imageWindow = { body: { scrollTop: 500 } };
 let focus, heading, buttonStyle;
 elements['ocr-review-title'].focus = opts => { focus = opts; };
 elements.recognize.classList = { replace(from, to) { buttonStyle = [from, to]; } };
 elements['ocr-thumbnail'] = { width: 450, height: 450, getContext: () => ({ fillRect() {}, drawImage() {} }) };
 const context = {
  $: id => elements[id], photo: {}, crop: () => ({ x: 0, y: 0, size: 100 }), imageWindow,
  renderImageWindow(title) { heading = title; },
 };
 const start = source.indexOf('function showImageReview()');
 const end = source.indexOf("$('edit-image-crop').onclick", start);
 vm.createContext(context);
 vm.runInContext(source.slice(start, end), context);
 context.showImageReview();
 assert.equal(elements['image-source'].open, false);
 assert.equal(elements['ocr-review'].hidden, false);
 assert.equal(elements['apply-image'].hidden, false);
 assert.equal(imageWindow.body.scrollTop, 0);
 assert.equal(heading, 'Sprawdź rozpoznaną planszę');
 assert.equal(focus.preventScroll, true);
 assert.deepEqual(buttonStyle, ['primary', 'secondary']);
 const detailStart = html.indexOf('<details id="image-source"');
 const detailEnd = html.indexOf('</details>', detailStart);
 assert(html.indexOf('id="recognize"') > detailStart && html.indexOf('id="recognize"') < detailEnd);
 assert.equal((html.match(/id="recognize"/g) || []).length, 1);
});

test('retake returns to the camera with the original opener and is blocked during OCR', () => {
 const source = fs.readFileSync(path.join(__dirname, '../dist/app.js'), 'utf8');
 const button = {};
 const imageOpener = {};
 let closed = 0;
 const forwarded = [];
 const context = {
  $: () => button, imageOpener, ocrBusy: false,
  imageDialog: { close() { closed++; } },
  importActions: { 'open-camera': opener => forwarded.push(opener) },
 };
 const start = source.indexOf("$('retake-photo').onclick");
 const end = source.indexOf("$('import-image').onclick", start);
 vm.createContext(context);
 vm.runInContext(source.slice(start, end), context);
 button.onclick();
 assert.equal(closed, 1);
 assert.deepEqual(forwarded, [imageOpener]);
 context.ocrBusy = true;
 button.onclick();
 assert.equal(closed, 1);
 assert.deepEqual(forwarded, [imageOpener]);
 const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'), 'utf8');
 assert(html.indexOf('id="retake-photo"') < html.indexOf('id="image-source"'));
});

test('dragging the crop accounts for letterboxing and clamps to image edges',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8'),handlers={},elements={'image-preview':{getBoundingClientRect:()=>({left:0,top:0,width:300,height:300}),addEventListener(n,f){handlers[n]=f;}},'crop-x':{value:50},'crop-y':{value:50},'ocr-review':{hidden:false},'apply-image':{hidden:false}};const c={$:id=>elements[id],photo:{width:600,height:300},ocrBusy:false,crop:()=>({x:150,y:0,size:300}),drawPhoto(){}};vm.createContext(c);vm.runInContext(source.slice(source.indexOf('let cropDrag=null;'),source.indexOf('function fineRotatePhoto')),c);
 // Rendered photo occupies y=75..225 inside the square canvas element.
 const preview=elements['image-preview'];preview.onpointerdown({clientX:100,clientY:100,pointerId:1,currentTarget:{setPointerCapture(){},getBoundingClientRect:preview.getBoundingClientRect},preventDefault(){}});preview.onpointermove({clientX:150,clientY:100,pointerId:1});assert(Math.abs(elements['crop-x'].value-83.3333333)<.001);assert.equal(elements['crop-y'].value,50);assert(elements['ocr-review'].hidden);preview.onpointermove({clientX:1000,clientY:100,pointerId:1});assert.equal(elements['crop-x'].value,100);handlers.pointerup();preview.onpointermove({clientX:0,clientY:100,pointerId:1});assert.equal(elements['crop-x'].value,100);
});

test('corner resize keeps the opposite corner fixed and clamps within the photo',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8'),elements={'image-preview':{getBoundingClientRect:()=>({left:0,top:0,width:300,height:300}),addEventListener(){}},'crop-size':{value:50},'crop-x':{value:50},'crop-y':{value:50},'ocr-review':{},'apply-image':{}};const c={$:id=>elements[id],photo:{width:600,height:600},ocrBusy:false,drawPhoto(){}};vm.createContext(c);vm.runInContext(source.split('\n').find(l=>l.startsWith('function crop()')),c);vm.runInContext(source.slice(source.indexOf('let cropDrag=null;'),source.indexOf('function fineRotatePhoto')),c);const preview=elements['image-preview'];preview.onpointerdown({clientX:225,clientY:225,pointerId:1,currentTarget:{setPointerCapture(){},getBoundingClientRect:preview.getBoundingClientRect},preventDefault(){}});preview.onpointermove({clientX:275,clientY:275,pointerId:1});let region=c.crop();assert(Math.abs(region.size-400)<1e-9);assert(Math.abs(region.x-150)<1e-9);assert(Math.abs(region.y-150)<1e-9);preview.onpointermove({clientX:1000,clientY:1000,pointerId:1});region=c.crop();assert(Math.abs(region.x-150)<1e-9);assert(Math.abs(region.x+region.size-600)<1e-9);
});

test('fine rotation uses the original for every angle, preserves dimensions and invalidates old recognition',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8'),original={width:900,height:600},calls=[],elements={'photo-angle':{value:2.5},'photo-angle-value':{},'ocr-review':{hidden:false},'apply-image':{hidden:false}},ctx={fillRect(){},translate(){},rotate(a){calls.push(a);},drawImage(image){assert.equal(image,original);}};const c={$:id=>elements[id],originalPhoto:original,photo:original,ocrBusy:false,document:{createElement(){return {getContext:()=>ctx};}},drawPhoto(){}};vm.createContext(c);vm.runInContext(source.split('\n').find(l=>l.startsWith('function fineRotatePhoto()')),c);c.fineRotatePhoto();assert.equal(c.photo.width,900);assert.equal(c.photo.height,600);assert.equal(elements['photo-angle-value'].textContent,'2.5°');assert(elements['ocr-review'].hidden);assert(elements['apply-image'].hidden);elements['photo-angle'].value=-1;c.fineRotatePhoto();assert(Math.abs(calls[0]-2.5*Math.PI/180)<1e-9);assert(Math.abs(calls[1]+Math.PI/180)<1e-9);
});
