const sharp=require('sharp');
(async()=>{
 const f='public/robot-gif-dark.gif';const m=await sharp(f,{animated:true}).metadata();
 for(const [w,colours,err] of [[1440,64,10],[1100,64,10],[960,64,8]]){
  const b=await sharp(f,{animated:true}).resize({width:w}).gif({delay:m.delay,loop:0,colours,dither:0,effort:10,interFrameMaxError:err,interPaletteMaxError:10}).toBuffer();
  console.log(w,b.length);
 }
})();
