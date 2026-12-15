// Camera ownership stays with this dialog, including late permission responses.
function createCameraSession(mediaDevices){
 let request=0,stream=null;
 function stop(){request++;stream?.getTracks().forEach(track=>track.stop());stream=null;}
 async function start(deviceId){stop();const current=request;const next=await mediaDevices.getUserMedia({audio:false,video:{...(deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:'environment'}}),width:{ideal:1920},height:{ideal:1920}}});if(current!==request){next.getTracks().forEach(track=>track.stop());return null;}stream=next;return next;}
 return {start,stop};
}
if(typeof module!=='undefined')module.exports={createCameraSession};
if(typeof document!=='undefined'){
 const dialog=$('camera-dialog'),video=$('camera-preview'),status=$('camera-status'),take=$('take-photo');
 const session=createCameraSession(navigator.mediaDevices),choice=$('camera-choice');let opening=0;
 let cameraOpener;
 const cameraWindow = GamesChestDialogWindow.mount(dialog, {
  accentHeader: true,
  restoreFocus: () => cameraOpener?.focus({ preventScroll: true }),
 });
 function stopCamera(){opening++;session.stop();video.pause();video.srcObject=null;video.hidden=true;take.disabled=true;}
 dialog.addEventListener('close',stopCamera);
 window.addEventListener('pagehide',stopCamera);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open){dialog.close();stopCamera();}});
 video.addEventListener('loadeddata',()=>{take.disabled=!dialog.open||!video.videoWidth;});
 async function startPreview(deviceId){
  const attempt=++opening;take.disabled=true;
  status.textContent='Zezwól przeglądarce na dostęp do aparatu. Mikrofon nie jest potrzebny.';
  if(!navigator.mediaDevices?.getUserMedia){status.textContent='Podgląd aparatu jest tutaj niedostępny. Użyj przycisku „Użyj aparatu telefonu” lub wczytaj obrazek.';return;}
  try{const stream=await session.start(deviceId);if(!stream||attempt!==opening||!dialog.open)return;video.srcObject=stream;video.hidden=false;await video.play();if(attempt!==opening||!dialog.open)return;take.disabled=!video.videoWidth;$('camera-view').style.aspectRatio=video.videoWidth+'/'+video.videoHeight;$('camera-guide').style.width=(Math.min(video.videoWidth*.9,video.videoHeight*.8)/video.videoWidth*100)+'%';status.textContent='Umieść całą planszę w podglądzie. Zielona ramka pomaga ją ustawić — nie musisz trafić idealnie. Po zdjęciu możesz przesunąć ramkę palcem lub myszą i obrócić obraz.';try{const devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');if(attempt!==opening||!dialog.open)return;choice.replaceChildren(...devices.map((d,i)=>{const option=document.createElement('option');option.value=d.deviceId;option.textContent=d.label||`Aparat ${i+1}`;return option;}));choice.value=stream.getVideoTracks()[0]?.getSettings?.().deviceId||deviceId||choice.options[0]?.value||'';$('camera-choice-label').hidden=devices.length<2;}catch{}}
  catch(error){if(attempt!==opening||!dialog.open)return;stopCamera();status.textContent=error.name==='NotAllowedError'?'Brak dostępu do aparatu. Zezwól na kamerę w ustawieniach przeglądarki lub użyj aparatu telefonu.':error.name==='NotFoundError'?'Nie znaleziono aparatu. Możesz wczytać gotowy obrazek.':'Nie udało się uruchomić aparatu. Sprawdź, czy nie korzysta z niego inna aplikacja, lub użyj aparatu telefonu.';}
 }
 importActions['open-camera'] = opener => {
  cameraOpener = opener;
  cameraWindow.render({ heading: SudokuI18n.text('Zrób zdjęcie sudoku'), closeLabel: SudokuI18n.text('Zamknij aparat') });
  cameraWindow.open();
  startPreview();
 };
 $('open-camera').onclick = () => importActions['open-camera']($('open-camera'));
 choice.onchange=()=>startPreview(choice.value);
 $('native-camera').onclick=()=>{dialog.close();stopCamera();choosePhotoFile($('camera-file'),cameraOpener);};
 take.onclick=async()=>{
  if(!video.videoWidth||!video.videoHeight){status.textContent='Poczekaj na obraz z aparatu.';return;}
  take.disabled=true;
  try{const canvas=document.createElement('canvas'),scale=Math.min(1,2400/Math.max(video.videoWidth,video.videoHeight));canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);dialog.close();stopCamera();await openPhoto(canvas,cameraOpener);}
  catch(error){message('Nie udało się odczytać zdjęcia. Spróbuj ponownie lub wczytaj obrazek.');if(dialog.open){take.disabled=false;status.textContent='Nie udało się zrobić zdjęcia. Spróbuj ponownie.';}}
 };
}
