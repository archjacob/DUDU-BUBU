// Place PNG sheets and animations.json in public/sprites/
// In scene.preload() call loadBears(this). In create() call registerBears(this).
// this.add.sprite(x,y,'Dudu').setOrigin(.5,308/320).setScale(.26).play('Dudu.run')
export function loadBears(scene,root='/sprites/'){
 scene.load.json('bearClips',root+'animations.json')
 for(const key of ['Dudu','Bubu','Together']) scene.load.spritesheet(key,root+key+'.png',{frameWidth:320,frameHeight:320})
}
export function registerBears(scene){
 for(const [sheet,data] of Object.entries(scene.cache.json.get('bearClips')))
 for(const [name,clip] of Object.entries(data.animations)){
 const key=sheet+'.'+name
 if(!scene.anims.exists(key))scene.anims.create({key,frames:clip.frames.map(frame=>({key:sheet,frame})),frameRate:clip.fps,repeat:clip.repeat})
 }
}
