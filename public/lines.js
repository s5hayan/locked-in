// Everything a coach can shout, by language and attitude. Each line is what you read, plus (when different) what Bulbul says.
// Bulbul pronounces Hinglish best when each language is written in its own script.
const LANGS={hi:{label:'Hinglish',code:'hi-IN'},en:{label:'English',code:'en-IN'}};
// One Sarvam Bulbul voice for each coach type and language.
const VOICES={male:{hi:'ratan_hi_sports',en:'ashwin_en_sports_energetic'},female:{hi:'simran_hi_social_excited',en:'ritu_en_reels'}};
const LINES={
 en:{sec:['seconds!'],
  tough:{go:['Go!'],push:[['Push!'],['Come on!'],['Don’t stop!'],['Stay tight!'],['Go harder!']],good:[['That’s it!'],['Good set!'],['Strong!']],two:['Two more!'],last:['Last one!'],ready:['Get ready!'],up:['Get up!'],hold:['Hold it!'],resume:['Back to it!'],
   hello:['I’m {n}. No excuses. Let’s work!'],done:['Good work today.'],start:['Let’s go.'],back:['Back to work.'],win:['Workout complete!'],bonus:['Bonus work. I like it.'],fail:['That does not count.']},
  hype:{go:['Go, go, go!'],push:[['You got this!'],['Looking strong!'],['Keep it up!'],['Yes!'],['So good!']],good:[['Amazing!'],['Love it!'],['Beautiful set!']],two:['Two more!'],last:['Last one!'],ready:['You ready?'],up:['Here we go!'],hold:['Breathe and hold!'],resume:['Let’s do this!'],
   hello:['Hey, I’m {n}! We’re going to smash this!'],done:['You crushed it today!'],start:['Let’s do this!'],back:['So good to see you!'],win:['You did it! Workout complete!'],bonus:['Extra work? I love it!'],fail:['That one doesn’t count, but you can go again.']}},
 hi:{sec:['second!','सेकंड!'],
  tough:{go:['Shuru!','शुरू!'],push:[['Zor laga!','ज़ोर लगा!'],['Chal chal chal!','चल चल चल!'],['Rukna nahi!','रुकना नहीं!'],['Body tight rakh!','Body tight रख!'],['Aur zor se!','और ज़ोर से!']],good:[['Yeh hui na baat!','ये हुई ना बात!'],['Badhiya set!','बढ़िया set!'],['Ekdum strong!','एकदम strong!']],two:['Bas do aur!','बस दो और!'],last:['Aakhri wala!','आख़री वाला!'],ready:['Taiyaar ho ja!','तैयार हो जा!'],up:['Chal, uth ja!','चल, उठ जा!'],hold:['Hold kar!','Hold कर!'],resume:['Chal, wapas shuru!','चल, वापस शुरू!'],
   hello:['Main {n}. Bahane ghar pe chhod ke aa!','मैं {n}. बहाने घर पे छोड़ के आ!'],done:['Aaj ka kaam ho gaya.','आज का काम हो गया.'],start:['Chal, shuru karte hain.','चल, शुरू करते हैं.'],back:['Aa gaya wapas? Chal.','आ गया वापस? चल.'],win:['Workout khatam! Shabaash!','Workout ख़तम! शाबाश!'],bonus:['Extra mehnat. Pasand aaya.','Extra मेहनत. पसंद आया.'],fail:['Yeh count nahi hoga!','ये count नहीं होगा!']},
  hype:{go:['Chalo chalo chalo!','चलो चलो चलो!'],push:[['Ho jayega!','हो जाएगा!'],['Kya baat hai!','क्या बात है!'],['Aise hi, aise hi!','ऐसे ही, ऐसे ही!'],['Haan! Bahut badhiya!','हाँ! बहुत बढ़िया!'],['Mast chal raha hai!','मस्त चल रहा है!']],good:[['Kamaal kar diya!','कमाल कर दिया!'],['Maza aa gaya!','मज़ा आ गया!'],['Superb set!','Superb set!']],two:['Sirf do aur!','सिर्फ़ दो और!'],last:['Last wala, chalo!','Last वाला, चलो!'],ready:['Ready ho?','Ready हो?'],up:['Chalo, phir se!','चलो, फिर से!'],hold:['Saans lo aur hold karo!','साँस लो और hold करो!'],resume:['Chalo, wapas aa jao!','चलो, वापस आ जाओ!'],
   hello:['Hi! Main {n}! Aaj toh dhamaal karenge!','Hi! मैं {n}! आज तो धमाल करेंगे!'],done:['Aaj toh kamaal kar diya!','आज तो कमाल कर दिया!'],start:['Chalo, shuru karein!','चलो, शुरू करें!'],back:['Aap aa gaye! Maza aayega!','आप आ गए! मज़ा आएगा!'],win:['Ho gaya! Workout complete!','हो गया! Workout complete!'],bonus:['Extra workout? Wah!','Extra workout? वाह!'],fail:['Yeh wala count nahi hoga, par phir se try karo!','ये वाला count नहीं होगा, पर फिर से try करो!']}}};
const N_HI='एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस'.split(' ');
const N_EN='one two three four five six seven eight nine TEN eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine thirty'.split(' ');
const COUNT={en:N_EN,hi:N_HI};
const said=l=>l[1]||l[0];
// Clip id -> text to record, for one language and attitude ('count' holds the numbers).
function clipTexts(lang,set,name){
  if(set=='count')return{...Object.fromEntries(COUNT[lang].map((w,i)=>[i+1,w+'!'])),sec:said(LINES[lang].sec)};
  const out={};for(const[k,v]of Object.entries(LINES[lang][set]))if(Array.isArray(v[0]))v.forEach((l,i)=>out[k+i]=said(l));else out[k]=said(v).replace('{n}',name);
  return out;
}
if(typeof module!='undefined')module.exports={LANGS,VOICES,LINES,COUNT,clipTexts};
