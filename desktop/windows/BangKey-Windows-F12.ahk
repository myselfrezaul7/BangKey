#Requires AutoHotkey v2.0
#SingleInstance Force

; =====================================================================
; BangKey Windows Companion (100% Offline — No Server Required)
; Works in Microsoft Word, WhatsApp Desktop, Notepad, Excel, Chrome!
; Toggle Bangla <-> English anywhere on Windows with: F12
; =====================================================================

global BangKeyActive := false
global TypingBuffer := ""
global Hook := ""
global BangKeyGlobalVoiceActive := false
global BangKeyVoiceTarget := 0
global BangKeyVoiceTargetRestored := false
global BangKeyVoiceRestoreBangla := false
; Keep these in sync with the current-user Windows installer layout.
global BangKeyUrl := "http://127.0.0.1:3000/"
global BangKeyLauncherPath := EnvGet("LOCALAPPDATA") "\BangKey\Launch-BangKey.vbs"

global WordMap := Map()
WordMap["ami"] := "আমি"
WordMap["aami"] := "আমি"
WordMap["amii"] := "আমি"
WordMap["tumi"] := "তুমি"
WordMap["toomi"] := "তুমি"
WordMap["tmi"] := "তুমি"
WordMap["apni"] := "আপনি"
WordMap["aapni"] := "আপনি"
WordMap["apny"] := "আপনি"
WordMap["se"] := "সে"
WordMap["she"] := "সে"
WordMap["tini"] := "তিনি"
WordMap["teeny"] := "তিনি"
WordMap["amra"] := "আমরা"
WordMap["aamra"] := "আমরা"
WordMap["tomra"] := "তোমরা"
WordMap["apnara"] := "আপনারা"
WordMap["aapnara"] := "আপনারা"
WordMap["tara"] := "তারা"
WordMap["era"] := "এরা"
WordMap["ora"] := "ওরা"
WordMap["tui"] := "তুই"
WordMap["tora"] := "তোরা"
WordMap["amar"] := "আমার"
WordMap["aamar"] := "আমার"
WordMap["tomar"] := "তোমার"
WordMap["apnar"] := "আপনার"
WordMap["aapnar"] := "আপনার"
WordMap["amader"] := "আমাদের"
WordMap["aamader"] := "আমাদের"
WordMap["tomader"] := "তোমাদের"
WordMap["tader"] := "তাদের"
WordMap["amake"] := "আমাকে"
WordMap["aamake"] := "আমাকে"
WordMap["tomake"] := "তোমাকে"
WordMap["apnake"] := "আপনাকে"
WordMap["aapnake"] := "আপনাকে"
WordMap["take"] := "তাকে"
WordMap["amay"] := "আমায়"
WordMap["aamay"] := "আমায়"
WordMap["tomay"] := "তোমায়"
WordMap["nijer"] := "নিজের"
WordMap["nije"] := "নিজে"
WordMap["sobar"] := "সবার"
WordMap["shobar"] := "সবার"
WordMap["sobai"] := "সবাই"
WordMap["shobai"] := "সবাই"
WordMap["kemon"] := "কেমন"
WordMap["kaemon"] := "কেমন"
WordMap["kamne"] := "কেমন"
WordMap["achen"] := "আছেন"
WordMap["asen"] := "আছেন"
WordMap["aachen"] := "আছেন"
WordMap["aasen"] := "আছেন"
WordMap["achhen"] := "আছেন"
WordMap["acho"] := "আছো"
WordMap["aso"] := "আসো"
WordMap["aacho"] := "আছো"
WordMap["achho"] := "আছো"
WordMap["achis"] := "আছিস"
WordMap["asis"] := "আছিস"
WordMap["achi"] := "আছি"
WordMap["asi"] := "আছি"
WordMap["aachi"] := "আছি"
WordMap["achhi"] := "আছি"
WordMap["bhalo"] := "ভালো"
WordMap["valo"] := "ভালো"
WordMap["bhala"] := "ভালো"
WordMap["vala"] := "ভালো"
WordMap["sundor"] := "সুন্দর"
WordMap["shundor"] := "সুন্দর"
WordMap["sundar"] := "সুন্দর"
WordMap["shundar"] := "সুন্দর"
WordMap["dhonnobad"] := "ধন্যবাদ"
WordMap["dhonnobaad"] := "ধন্যবাদ"
WordMap["dhonnobadh"] := "ধন্যবাদ"
WordMap["dhnobad"] := "ধন্যবাদ"
WordMap["donnobad"] := "ধন্যবাদ"
WordMap["shwagotom"] := "স্বাগতম"
WordMap["sagotom"] := "স্বাগতম"
WordMap["swagatam"] := "স্বাগতম"
WordMap["shagotom"] := "স্বাগতম"
WordMap["salam"] := "সালাম"
WordMap["shalam"] := "সালাম"
WordMap["nomoshkar"] := "নমস্কার"
WordMap["nomoskar"] := "নমস্কার"
WordMap["bhalobashi"] := "ভালোবাসি"
WordMap["valobashi"] := "ভালোবাসি"
WordMap["valobasi"] := "ভালোবাসি"
WordMap["bhalobasi"] := "ভালোবাসি"
WordMap["bhalobasha"] := "ভালোবাসা"
WordMap["valobasha"] := "ভালোবাসা"
WordMap["valobasa"] := "ভালোবাসা"
WordMap["bhalobasa"] := "ভালোবাসা"
WordMap["bondhu"] := "বন্ধু"
WordMap["bondu"] := "বন্ধু"
WordMap["bandhobi"] := "বান্ধবী"
WordMap["priyo"] := "প্রিয়"
WordMap["priya"] := "প্রিয়"
WordMap["ki"] := "কি"
WordMap["kee"] := "কী"
WordMap["keno"] := "কেন"
WordMap["kaeno"] := "কেন"
WordMap["kothay"] := "কোথায়"
WordMap["kothaye"] := "কোথায়"
WordMap["kokhon"] := "কখন"
WordMap["kibhabe"] := "কীভাবে"
WordMap["kivabe"] := "কিভাবে"
WordMap["kemne"] := "কিভাবে"
WordMap["ke"] := "কে"
WordMap["kar"] := "কার"
WordMap["kake"] := "কাকে"
WordMap["kobe"] := "কবে"
WordMap["kon"] := "কোন"
WordMap["konti"] := "কোনটি"
WordMap["koto"] := "কত"
WordMap["koyti"] := "কয়টি"
WordMap["inshallah"] := "ইনশাল্লাহ"
WordMap["inshaallah"] := "ইনশাল্লাহ"
WordMap["insha-allah"] := "ইনশাল্লাহ"
WordMap["alhamdulillah"] := "আলহামদুলিল্লাহ"
WordMap["alhamdolillah"] := "আলহামদুলিল্লাহ"
WordMap["mashallah"] := "মাশাল্লাহ"
WordMap["mashaallah"] := "মাশাল্লাহ"
WordMap["subhanallah"] := "সুবহানাল্লাহ"
WordMap["allah"] := "আল্লাহ"
WordMap["khoda"] := "খোদা"
WordMap["bhogoban"] := "ভগবান"
WordMap["eid"] := "ঈদ"
WordMap["mobarak"] := "মোবারক"
WordMap["mubarak"] := "মোবারক"
WordMap["puja"] := "পূজা"
WordMap["pooja"] := "পূজা"
WordMap["utsob"] := "উৎসব"
WordMap["noboborsho"] := "নববর্ষ"
WordMap["pahela baishakh"] := "নববর্ষ"
WordMap["shubhokamona"] := "শুভকামনা"
WordMap["suvokamona"] := "শুভকামনা"
WordMap["shuvokamona"] := "শুভকামনা"
WordMap["obhinondon"] := "অভিনন্দন"
WordMap["ovinondon"] := "অভিনন্দন"
WordMap["korchi"] := "করছি"
WordMap["korci"] := "করছি"
WordMap["korsi"] := "করছি"
WordMap["korcho"] := "করছ"
WordMap["korco"] := "করছ"
WordMap["korso"] := "করছ"
WordMap["korchen"] := "করছেন"
WordMap["korcen"] := "করছেন"
WordMap["korsen"] := "করছেন"
WordMap["korbo"] := "করবো"
WordMap["korben"] := "করবেন"
WordMap["korbe"] := "করবে"
WordMap["kori"] := "করি"
WordMap["koro"] := "করো"
WordMap["koren"] := "করেন"
WordMap["korte"] := "করতে"
WordMap["kore"] := "করে"
WordMap["korechi"] := "করেছি"
WordMap["koresi"] := "করেছি"
WordMap["korechen"] := "করেছেন"
WordMap["koresen"] := "করেছেন"
WordMap["bolchi"] := "বলছি"
WordMap["bolci"] := "বলছি"
WordMap["bolsi"] := "বলছি"
WordMap["bolun"] := "বলুন"
WordMap["bolo"] := "বলো"
WordMap["boli"] := "বলি"
WordMap["bole"] := "বলে"
WordMap["bolben"] := "বলবেন"
WordMap["bolbe"] := "বলবে"
WordMap["bolbo"] := "বলব"
WordMap["bollam"] := "বললাম"
WordMap["bolte"] := "বলতে"
WordMap["dekhchi"] := "দেখছি"
WordMap["dekhsi"] := "দেখছি"
WordMap["dekhun"] := "দেখুন"
WordMap["dekho"] := "দেখো"
WordMap["dekha"] := "দেখা"
WordMap["dekhbo"] := "দেখব"
WordMap["dekhte"] := "দেখতে"
WordMap["dekha hobe"] := "দেখা হবে"
WordMap["jacchi"] := "যাচ্ছি"
WordMap["jassi"] := "যাচ্ছি"
WordMap["jabo"] := "যাব"
WordMap["zabo"] := "যাব"
WordMap["jaben"] := "যাবেন"
WordMap["zaben"] := "যাবেন"
WordMap["jabe"] := "যাবে"
WordMap["jao"] := "যাও"
WordMap["jan"] := "যান"
WordMap["gelam"] := "গেলাম"
WordMap["gelo"] := "গেল"
WordMap["geche"] := "গেছে"
WordMap["gese"] := "গেছে"
WordMap["aschi"] := "আসছি"
WordMap["ashi"] := "আসছি"
WordMap["ashchi"] := "আসছি"
WordMap["asbo"] := "আসব"
WordMap["ashbo"] := "আসব"
WordMap["asben"] := "আসবেন"
WordMap["ashben"] := "আসবেন"
WordMap["asun"] := "আসুন"
WordMap["ashun"] := "আসুন"
WordMap["asho"] := "আসো"
WordMap["eseche"] := "এসেছে"
WordMap["esese"] := "এসেছে"
WordMap["esechi"] := "এসেছি"
WordMap["esesi"] := "এসেছি"
WordMap["khacchi"] := "খাচ্ছি"
WordMap["khassi"] := "খাচ্ছি"
WordMap["khabo"] := "খাব"
WordMap["khaben"] := "খাবেন"
WordMap["khabe"] := "খাবে"
WordMap["kheyechi"] := "খেয়েছি"
WordMap["kheyesi"] := "খেয়েছি"
WordMap["kheyechen"] := "খেয়েছেন"
WordMap["kheyesen"] := "খেয়েছেন"
WordMap["kheyecho"] := "খেয়েছ"
WordMap["kheyeso"] := "খেয়েছ"
WordMap["shunun"] := "শুনুন"
WordMap["sunun"] := "শুনুন"
WordMap["shono"] := "শোনো"
WordMap["sono"] := "শোনো"
WordMap["shunchi"] := "শুনছি"
WordMap["shunsi"] := "শুনছি"
WordMap["sunchi"] := "শুনছি"
WordMap["pari"] := "পারি"
WordMap["paren"] := "পারেন"
WordMap["paro"] := "পারো"
WordMap["parbo"] := "পারব"
WordMap["parben"] := "পারবেন"
WordMap["jani"] := "জানি"
WordMap["janen"] := "জানেন"
WordMap["jano"] := "জানো"
WordMap["janina"] := "জানিনা"
WordMap["bujhi"] := "বুঝি"
WordMap["bujhechi"] := "বুঝেছি"
WordMap["bujhesi"] := "বুঝেছি"
WordMap["bujhte"] := "বুঝতে"
WordMap["chai"] := "চাই"
WordMap["chao"] := "চাও"
WordMap["chan"] := "চান"
WordMap["chaichi"] := "চাইছি"
WordMap["dao"] := "দাও"
WordMap["din"] := "দিন"
WordMap["deben"] := "দেবেন"
WordMap["debe"] := "দেবে"
WordMap["diyechi"] := "দিয়েছি"
WordMap["diyesi"] := "দিয়েছি"
WordMap["dite"] := "দিতে"
WordMap["nin"] := "নিন"
WordMap["nao"] := "নাও"
WordMap["nebo"] := "নেব"
WordMap["nite"] := "নিতে"
WordMap["hobe"] := "হবে"
WordMap["hoyeche"] := "হয়েছে"
WordMap["hoyese"] := "হয়েছে"
WordMap["hocche"] := "হচ্ছে"
WordMap["hosse"] := "হচ্ছে"
WordMap["holo"] := "হল"
WordMap["hoy"] := "হয়"
WordMap["hole"] := "হলে"
WordMap["ache"] := "আছে"
WordMap["ase"] := "আছে"
WordMap["chilo"] := "ছিল"
WordMap["silo"] := "ছিল"
WordMap["chilen"] := "ছিলেন"
WordMap["silen"] := "ছিলেন"
WordMap["nei"] := "নেই"
WordMap["nai"] := "নাই"
WordMap["thakben"] := "থাকবেন"
WordMap["thako"] := "থাকো"
WordMap["thakbo"] := "থাকব"
WordMap["thake"] := "থাকে"
WordMap["ebong"] := "এবং"
WordMap["o"] := "ও"
WordMap["kintu"] := "কিন্তু"
WordMap["othoba"] := "অথবা"
WordMap["ba"] := "বা"
WordMap["tobe"] := "তবে"
WordMap["tai"] := "তাই"
WordMap["karon"] := "কারণ"
WordMap["sutorang"] := "সুতরাং"
WordMap["jodi"] := "যদি"
WordMap["zodi"] := "যদি"
WordMap["tahole"] := "তাহলে"
WordMap["jeno"] := "যেন"
WordMap["na"] := "না"
WordMap["ha"] := "হ্যাঁ"
WordMap["haa"] := "হ্যাঁ"
WordMap["hea"] := "হ্যাঁ"
WordMap["he"] := "হ্যাঁ"
WordMap["ji"] := "জি"
WordMap["jee"] := "জী"
WordMap["thik"] := "ঠিক"
WordMap["tik"] := "ঠিক"
WordMap["thik ache"] := "ঠিক আছে"
WordMap["thikase"] := "ঠিক আছে"
WordMap["thikache"] := "ঠিক আছে"
WordMap["ashole"] := "আসলে"
WordMap["asole"] := "আসলে"
WordMap["oboshshoy"] := "অবশ্যই"
WordMap["obossoi"] := "অবশ্যই"
WordMap["oboshyoi"] := "অবশ্যই"
WordMap["sombhob"] := "সম্ভব"
WordMap["osombhob"] := "অসম্ভব"
WordMap["khub"] := "খুব"
WordMap["onek"] := "অনেক"
WordMap["awnek"] := "অনেক"
WordMap["ektu"] := "একটু"
WordMap["beshi"] := "বেশি"
WordMap["besi"] := "বেশি"
WordMap["kom"] := "কম"
WordMap["shob"] := "সব"
WordMap["sob"] := "সব"
WordMap["kichu"] := "কিছু"
WordMap["kisu"] := "কিছু"
WordMap["shobkichu"] := "সবকিছু"
WordMap["sobkisu"] := "সবকিছু"
WordMap["onno"] := "অন্য"
WordMap["onnanno"] := "অন্যান্য"
WordMap["shudhu"] := "শুধু"
WordMap["sudu"] := "শুধু"
WordMap["matro"] := "মাত্র"
WordMap["jonno"] := "জন্য"
WordMap["janno"] := "জন্য"
WordMap["shathe"] := "সাথে"
WordMap["sathe"] := "সাথে"
WordMap["kache"] := "কাছে"
WordMap["kase"] := "কাছে"
WordMap["dure"] := "দূরে"
WordMap["bhitore"] := "ভিতরে"
WordMap["vitore"] := "ভিতরে"
WordMap["bhetore"] := "ভেতরে"
WordMap["vetore"] := "ভেতরে"
WordMap["baire"] := "বাইরে"
WordMap["upore"] := "উপরে"
WordMap["niche"] := "নিচে"
WordMap["nise"] := "নিচে"
WordMap["age"] := "আগে"
WordMap["pore"] := "পরে"
WordMap["ekhon"] := "এখন"
WordMap["tokhon"] := "তখন"
WordMap["kokhono"] := "কখনও"
WordMap["shobshomoy"] := "সবসময়"
WordMap["sobshomoy"] := "সবসময়"
WordMap["majhemajhe"] := "মাঝেমধ্যে"
WordMap["majhemaddhe"] := "মাঝেমধ্যে"
WordMap["druto"] := "দ্রুত"
WordMap["taratari"] := "তাড়াতাড়ি"
WordMap["aste"] := "আস্তে"
WordMap["sohoj"] := "সহজ"
WordMap["kothin"] := "কঠিন"
WordMap["shotti"] := "সত্যি"
WordMap["sotti"] := "সত্যি"
WordMap["sotyi"] := "সত্যি"
WordMap["mittha"] := "মিথ্যা"
WordMap["somoy"] := "সময়"
WordMap["shomoy"] := "সময়"
WordMap["aj"] := "আজ"
WordMap["aaj"] := "আজ"
WordMap["ajke"] := "আজকে"
WordMap["aajke"] := "আজকে"
WordMap["kal"] := "কাল"
WordMap["kaal"] := "কাল"
WordMap["kalke"] := "কালকে"
WordMap["gotokal"] := "গতকাল"
WordMap["agamikal"] := "আগামীকাল"
WordMap["porshu"] := "পরশু"
WordMap["sokal"] := "সকাল"
WordMap["shokal"] := "সকাল"
WordMap["sokale"] := "সকালে"
WordMap["shokale"] := "সকালে"
WordMap["dupur"] := "দুপুর"
WordMap["dupure"] := "দুপুরে"
WordMap["bikal"] := "বিকাল"
WordMap["bikel"] := "বিকেল"
WordMap["sondhya"] := "সন্ধ্যা"
WordMap["shondha"] := "সন্ধ্যা"
WordMap["shondhya"] := "সন্ধ্যা"
WordMap["rat"] := "রাত"
WordMap["raat"] := "রাত"
WordMap["rate"] := "রাতে"
WordMap["raate"] := "রাতে"
WordMap["ratri"] := "রাত্রি"
WordMap["soptaho"] := "সপ্তাহ"
WordMap["shoptaho"] := "সপ্তাহ"
WordMap["mash"] := "মাস"
WordMap["mas"] := "মাস"
WordMap["bochor"] := "বছর"
WordMap["bosor"] := "বছর"
WordMap["tarikh"] := "তারিখ"
WordMap["ghonta"] := "ঘণ্টা"
WordMap["minit"] := "মিনিট"
WordMap["minute"] := "মিনিট"
WordMap["second"] := "সেকেন্ড"
WordMap["sekend"] := "সেকেন্ড"
WordMap["bangla"] := "বাংলা"
WordMap["baangla"] := "বাংলা"
WordMap["bangladesh"] := "বাংলাদেশ"
WordMap["bd"] := "বাংলাদেশ"
WordMap["bangali"] := "বাঙালি"
WordMap["bhasha"] := "ভাষা"
WordMap["bhasa"] := "ভাষা"
WordMap["vasha"] := "ভাষা"
WordMap["matribhasha"] := "মাতৃভাষা"
WordMap["desh"] := "দেশ"
WordMap["des"] := "দেশ"
WordMap["bidesh"] := "বিদেশ"
WordMap["shohor"] := "শহর"
WordMap["sohor"] := "শহর"
WordMap["gram"] := "গ্রাম"
WordMap["dhaka"] := "ঢাকা"
WordMap["chattogram"] := "চট্টগ্রাম"
WordMap["chittagong"] := "চট্টগ্রাম"
WordMap["sylhet"] := "সিলেট"
WordMap["silet"] := "সিলেট"
WordMap["rajshahi"] := "রাজশাহী"
WordMap["khulna"] := "খুলনা"
WordMap["barisal"] := "বরিশাল"
WordMap["barishal"] := "বরিশাল"
WordMap["cumilla"] := "কুমিল্লা"
WordMap["comilla"] := "কুমিল্লা"
WordMap["rongpur"] := "রংপুর"
WordMap["rangpur"] := "রংপুর"
WordMap["moymonsingho"] := "ময়মনসিংহ"
WordMap["mymensingh"] := "ময়মনসিংহ"
WordMap["shadhinota"] := "স্বাধীনতা"
WordMap["sadhinota"] := "স্বাধীনতা"
WordMap["muktijuddho"] := "মুক্তিযুদ্ধ"
WordMap["muktijoddha"] := "মুক্তিযোদ্ধা"
WordMap["shohid"] := "শহীদ"
WordMap["jatiyo"] := "জাতীয়"
WordMap["potaka"] := "পতাকা"
WordMap["songit"] := "সংগীত"
WordMap["ma"] := "মা"
WordMap["maa"] := "মা"
WordMap["baba"] := "বাবা"
WordMap["abba"] := "বাবা"
WordMap["bhai"] := "ভাই"
WordMap["vai"] := "ভাই"
WordMap["bon"] := "বোন"
WordMap["dada"] := "দাদা"
WordMap["dadi"] := "দাদি"
WordMap["nana"] := "নানা"
WordMap["nani"] := "নানি"
WordMap["kaka"] := "কাকা"
WordMap["mama"] := "মামা"
WordMap["poribar"] := "পরিবার"
WordMap["attiyo"] := "আত্মীয়"
WordMap["sontan"] := "সন্তান"
WordMap["chele"] := "ছেলে"
WordMap["meye"] := "মেয়ে"
WordMap["manush"] := "মানুষ"
WordMap["manus"] := "মানুষ"
WordMap["mon"] := "মন"
WordMap["shorir"] := "শরীর"
WordMap["sorir"] := "শরীর"
WordMap["shastho"] := "স্বাস্থ্য"
WordMap["sastho"] := "স্বাস্থ্য"
WordMap["shasthyo"] := "স্বাস্থ্য"
WordMap["chokh"] := "চোখ"
WordMap["hat"] := "হাত"
WordMap["pa"] := "পা"
WordMap["matha"] := "মাথা"
WordMap["hridoy"] := "হৃদয়"
WordMap["jibon"] := "জীবন"
WordMap["zibon"] := "জীবন"
WordMap["shanti"] := "শান্তি"
WordMap["santi"] := "শান্তি"
WordMap["khushi"] := "খুশি"
WordMap["khusi"] := "খুশি"
WordMap["anondo"] := "আনন্দ"
WordMap["dukkho"] := "দুঃখ"
WordMap["dukho"] := "দুঃখ"
WordMap["koshto"] := "কষ্ট"
WordMap["kosto"] := "কষ্ট"
WordMap["sahajjo"] := "সাহায্য"
WordMap["shahajjo"] := "সাহায্য"
WordMap["bari"] := "বাড়ি"
WordMap["baari"] := "বাড়ি"
WordMap["basha"] := "বাসা"
WordMap["basa"] := "বাসা"
WordMap["bashay"] := "বাসায়"
WordMap["basay"] := "বাসায়"
WordMap["ghor"] := "ঘর"
WordMap["rasta"] := "রাস্তা"
WordMap["raasta"] := "রাস্তা"
WordMap["gari"] := "গাড়ি"
WordMap["khabar"] := "খাবার"
WordMap["bhat"] := "ভাত"
WordMap["pani"] := "পানি"
WordMap["jol"] := "জল"
WordMap["cha"] := "চা"
WordMap["coffee"] := "কফি"
WordMap["kofi"] := "কফি"
WordMap["mach"] := "মাছ"
WordMap["maach"] := "মাছ"
WordMap["mangsho"] := "মাংস"
WordMap["fol"] := "ফল"
WordMap["ful"] := "ফুল"
WordMap["phul"] := "ফুল"
WordMap["nodi"] := "নদী"
WordMap["brishti"] := "বৃষ্টি"
WordMap["bristi"] := "বৃষ্টি"
WordMap["rod"] := "রোদ"
WordMap["roddur"] := "রোদ্দুর"
WordMap["shit"] := "শীত"
WordMap["gorom"] := "গরম"
WordMap["thanda"] := "ঠান্ডা"
WordMap["batash"] := "বাতাস"
WordMap["akash"] := "আকাশ"
WordMap["shikkha"] := "শিক্ষা"
WordMap["sikkha"] := "শিক্ষা"
WordMap["shikka"] := "শিক্ষা"
WordMap["shikkhok"] := "শিক্ষক"
WordMap["sikkhok"] := "শিক্ষক"
WordMap["porikkha"] := "পরীক্ষা"
WordMap["porikha"] := "পরীক্ষা"
WordMap["poriksha"] := "পরীক্ষা"
WordMap["chhatro"] := "ছাত্র"
WordMap["chatro"] := "ছাত্র"
WordMap["chhatri"] := "ছাত্রী"
WordMap["chatri"] := "ছাত্রী"
WordMap["school"] := "স্কুল"
WordMap["skul"] := "স্কুল"
WordMap["college"] := "কলেজ"
WordMap["kolej"] := "কলেজ"
WordMap["bishwobiddaloy"] := "বিশ্ববিদ্যালয়"
WordMap["varsity"] := "বিশ্ববিদ্যালয়"
WordMap["university"] := "বিশ্ববিদ্যালয়"
WordMap["kaj"] := "কাজ"
WordMap["kaaj"] := "কাজ"
WordMap["kaz"] := "কাজ"
WordMap["office"] := "অফিস"
WordMap["ofis"] := "অফিস"
WordMap["office-e"] := "অফিসে"
WordMap["ofise"] := "অফিসে"
WordMap["byabsha"] := "ব্যবসা"
WordMap["bebsha"] := "ব্যবসা"
WordMap["chakri"] := "চাকরি"
WordMap["cakri"] := "চাকরি"
WordMap["taka"] := "টাকা"
WordMap["poysha"] := "পয়সা"
WordMap["poisa"] := "পয়সা"
WordMap["bank"] := "ব্যাংক"
WordMap["computer"] := "কম্পিউটার"
WordMap["mobile"] := "মোবাইল"
WordMap["phone"] := "ফোন"
WordMap["fon"] := "ফোন"
WordMap["internet"] := "ইন্টারনেট"
WordMap["keyboard"] := "কীবোর্ড"
WordMap["typing"] := "টাইপিং"
WordMap["windows"] := "উইন্ডোজ"
WordMap["screen"] := "স্ক্রিন"
WordMap["software"] := "সফটওয়্যার"
WordMap["barta"] := "বার্তা"
WordMap["message"] := "বার্তা"
WordMap["chithi"] := "চিঠি"
WordMap["cithi"] := "চিঠি"
WordMap["boi"] := "বই"
WordMap["khata"] := "খাতা"
WordMap["kolom"] := "কলম"
WordMap["kagoj"] := "কাগজ"
WordMap["gaan"] := "গান"
WordMap["gan"] := "গান"
WordMap["chobi"] := "ছবি"
WordMap["chbi"] := "ছবি"
WordMap["khobor"] := "খবর"
WordMap["kotha"] := "কথা"
WordMap["proshno"] := "প্রশ্ন"
WordMap["prosno"] := "প্রশ্ন"
WordMap["uttor"] := "উত্তর"
WordMap["notun"] := "নতুন"
WordMap["purano"] := "পুরানো"
WordMap["shuru"] := "শুরু"
WordMap["suru"] := "শুরু"
WordMap["shesh"] := "শেষ"
WordMap["sesh"] := "শেষ"

ShowHud(msg, duration := 1400) {
    ToolTip(msg)
    SetTimer(() => ToolTip(), -duration)
}

RefreshTrayMode() {
    global BangKeyActive
    global A_TrayMenu, A_IconTip
    if (BangKeyActive) {
        A_TrayMenu.Check("বাংলা চালু")
        A_TrayMenu.Uncheck("English চালু")
        A_IconTip := "BangKey — বাংলা চালু"
    } else {
        A_TrayMenu.Uncheck("বাংলা চালু")
        A_TrayMenu.Check("English চালু")
        A_IconTip := "BangKey — English চালু"
    }
}

SetBanglaMode(*) {
    global BangKeyActive
    if (BangKeyActive)
        return
    BangKeyActive := true
    StartBanglaHook()
    RefreshTrayMode()
    ShowHud("BangKey: বাংলা চালু (F12 চাপলে English)")
}

SetEnglishMode(*) {
    global BangKeyActive
    if (!BangKeyActive)
        return
    StopBanglaHook()
    BangKeyActive := false
    RefreshTrayMode()
    ShowHud("BangKey: English (F12 চাপলে বাংলা)")
}

ToggleBangKeyMode(*) {
    global BangKeyActive
    if (BangKeyActive)
        SetEnglishMode()
    else
        SetBanglaMode()
}

OpenBangKey(*) {
    global BangKeyUrl, BangKeyLauncherPath
    if FileExist(BangKeyLauncherPath) {
        Run('wscript.exe "' BangKeyLauncherPath '"')
        return
    }
    if IsBangKeyServerReachable() {
        Run(BangKeyUrl)
        return
    }
    MsgBox("BangKey is not installed yet. Open the BangKey installer or setup guide, then try again.", "BangKey")
}

IsBangKeyServerReachable() {
    global BangKeyUrl
    try {
        request := ComObject("WinHttp.WinHttpRequest.5.1")
        request.SetTimeouts(250, 250, 250, 250)
        request.Open("GET", BangKeyUrl, false)
        request.Send()
        return request.Status >= 200 && request.Status < 400
    } catch {
        return false
    }
}

ToggleGlobalVoice(*) {
    global BangKeyGlobalVoiceActive
    if (BangKeyGlobalVoiceActive)
        StopGlobalVoice()
    else
        StartGlobalVoice()
}

StartGlobalVoice() {
    global BangKeyGlobalVoiceActive, BangKeyLauncherPath, BangKeyActive
    global BangKeyVoiceTarget, BangKeyVoiceTargetRestored, BangKeyVoiceRestoreBangla
    if (BangKeyGlobalVoiceActive)
        return

    BangKeyVoiceTarget := WinGetID("A")
    BangKeyVoiceTargetRestored := false
    BangKeyVoiceRestoreBangla := BangKeyActive
    if (BangKeyActive) {
        StopBanglaHook()
        BangKeyActive := false
        RefreshTrayMode()
    }

    BangKeyGlobalVoiceActive := true
    if FileExist(BangKeyLauncherPath) {
        Run('wscript.exe "' BangKeyLauncherPath '" --global-voice')
        SetTimer(PollGlobalVoice, 150)
        ShowHud("Bangla voice চালু হচ্ছে — মাইক্রোফোন অনুমতি দিন", 5000)
    } else {
        BangKeyGlobalVoiceActive := false
        ShowHud("BangKey ইনস্টল নেই — আগে Install/Repair করুন", 4000)
    }
}

StopGlobalVoice(*) {
    global BangKeyGlobalVoiceActive, BangKeyUrl, BangKeyVoiceTarget, BangKeyVoiceRestoreBangla, BangKeyActive
    if (!BangKeyGlobalVoiceActive)
        return
    BangKeyGlobalVoiceActive := false
    SetTimer(PollGlobalVoice, 0)
    try {
        request := ComObject("WinHttp.WinHttpRequest.5.1")
        request.SetTimeouts(300, 300, 300, 300)
        request.Open("POST", BangKeyUrl "api/desktop-voice/stop", false)
        request.Send("{}")
    }
    if (BangKeyVoiceRestoreBangla) {
        BangKeyActive := true
        StartBanglaHook()
        RefreshTrayMode()
        BangKeyVoiceRestoreBangla := false
    }
    if (BangKeyVoiceTarget && WinExist("ahk_id " BangKeyVoiceTarget))
        WinActivate("ahk_id " BangKeyVoiceTarget)
    ShowHud("Bangla voice বন্ধ", 1800)
}

PollGlobalVoice() {
    global BangKeyGlobalVoiceActive, BangKeyUrl, BangKeyVoiceTarget
    global BangKeyVoiceTargetRestored
    if (!BangKeyGlobalVoiceActive)
        return
    try {
        request := ComObject("WinHttp.WinHttpRequest.5.1")
        request.SetTimeouts(300, 300, 300, 300)
        request.Open("GET", BangKeyUrl "api/desktop-voice/next", false)
        request.Send()
        if (request.GetResponseHeader("X-BangKey-Voice-Active") = "0" && BangKeyVoiceTargetRestored) {
            StopGlobalVoice()
            return
        }
        if (request.GetResponseHeader("X-BangKey-Voice-Ready") = "1" && !BangKeyVoiceTargetRestored) {
            BangKeyVoiceTargetRestored := true
            if (BangKeyVoiceTarget && WinExist("ahk_id " BangKeyVoiceTarget))
                WinActivate("ahk_id " BangKeyVoiceTarget)
            ShowHud("শুনছি — বলুন, থামাতে Ctrl+Alt+V", 3000)
        }
        spokenText := request.ResponseText
        if (spokenText != "")
            SendText(spokenText)
    } catch {
        ; The local server may still be starting; the next timer tick will retry.
    }
}

InitializeBangKeyTray() {
    global A_TrayMenu
    A_TrayMenu.Delete()
    A_TrayMenu.Add("বাংলা চালু", SetBanglaMode)
    A_TrayMenu.Add("English চালু", SetEnglishMode)
    A_TrayMenu.Add()
    A_TrayMenu.Add("বাংলা ভয়েস টাইপিং (Ctrl+Alt+V)", ToggleGlobalVoice)
    A_TrayMenu.Add()
    A_TrayMenu.Add("Open BangKey", OpenBangKey)
    A_TrayMenu.Add()
    A_TrayMenu.Add("Exit BangKey", (*) => ExitApp())
    A_TrayMenu.Default := "Open BangKey"
    A_TrayMenu.ClickCount := 2
    RefreshTrayMode()
}

TransliterateBangla(str) {
    global WordMap
    if (str = "")
        return ""
    lower := StrLower(str)
    if WordMap.Has(lower)
        return WordMap[lower]

    static patterns := [
        ["kkh", "ক্ষ", 0], ["kSh", "ক্ষ", 0], ["jny", "জ্ঞ", 0], ["rri", "ৃ", 1, "ঋ"],
        ["bh", "ভ", 0], ["ph", "ফ", 0], ["th", "থ", 0], ["Th", "ঠ", 0],
        ["dh", "ধ", 0], ["Dh", "ঢ", 0], ["kh", "খ", 0], ["gh", "ঘ", 0],
        ["ch", "চ", 0], ["Ch", "ছ", 0], ["jh", "ঝ", 0], ["sh", "শ", 0],
        ["Sh", "ষ", 0], ["ng", "ং", 0], ["Ng", "ঙ", 0], ["nd", "ন্দ", 0],
        ["nt", "ন্ত", 0], ["st", "স্ত", 0], ["tr", "ত্র", 0], ["pr", "প্র", 0],
        ["kr", "ক্র", 0], ["gr", "গ্র", 0], ["br", "ব্র", 0], ["dr", "দ্র", 0],
        ["ou", "ৌ", 1, "ঔ"], ["oi", "ৈ", 1, "ঐ"], ["OI", "ৈ", 1, "ঐ"],
        ["oo", "ূ", 1, "ঊ"], ["ee", "ী", 1, "ঈ"], ["aa", "া", 1, "আ"],
        ["ri", "ৃ", 1, "ঋ"],
        ["T", "ট", 0], ["D", "ড", 0], ["R", "ড়", 0], ["N", "ণ", 0], ["S", "ষ", 0], ["O", "ও", 0],
        ["k", "ক", 0], ["g", "গ", 0], ["c", "চ", 0], ["j", "জ", 0], ["t", "ত", 0],
        ["d", "দ", 0], ["n", "ন", 0], ["p", "প", 0], ["f", "ফ", 0], ["b", "ব", 0],
        ["v", "ভ", 0], ["m", "ম", 0], ["z", "য", 0], ["r", "র", 0], ["l", "ল", 0],
        ["s", "স", 0], ["h", "হ", 0], ["y", "য়", 0], ["w", "ও", 0], ["q", "ক", 0], ["x", "ক্স", 0],
        ["a", "া", 1, "আ"], ["i", "ি", 1, "ই"], ["I", "ী", 1, "ঈ"],
        ["u", "ু", 1, "উ"], ["U", "ূ", 1, "ঊ"], ["e", "ে", 1, "এ"], ["o", "ো", 1, "অ"]
    ]

    out := ""
    i := 1
    lenStr := StrLen(str)
    prevCons := false

    while (i <= lenStr) {
        matched := false
        for pat in patterns {
            pLen := StrLen(pat[1])
            if (i + pLen - 1 <= lenStr && SubStr(str, i, pLen) == pat[1]) {
                if (pat[3] = 1) {
                    if (prevCons) {
                        if (pat[1] == "o") {
                            out .= (i + pLen - 1 = lenStr) ? "ো" : ""
                        } else {
                            out .= pat[2]
                        }
                    } else {
                        out .= (pat[1] == "a" && i = 1 && lenStr > 1) ? "অ" : pat[4]
                    }
                    prevCons := false
                } else {
                    out .= pat[2]
                    prevCons := (pat[2] != "ং" && pat[2] != "ও")
                }
                i += pLen
                matched := true
                break
            }
        }
        if (!matched) {
            out .= SubStr(str, i, 1)
            prevCons := false
            i += 1
        }
    }
    return out
}

CommitBuffer(suffix := "") {
    global TypingBuffer
    if (TypingBuffer != "") {
        bangla := TransliterateBangla(TypingBuffer)
        TypingBuffer := ""
        ToolTip()
        SendText(bangla . suffix)
    } else if (suffix != "") {
        SendText(suffix)
    }
}

StartBanglaHook() {
    global Hook, TypingBuffer
    TypingBuffer := ""
    ; Text is hidden by default. This is what prevents English keystrokes leaking into the app.
    Hook := InputHook("L0")
    ; Observe non-text keys, but let normal navigation and shortcuts continue to the app.
    Hook.KeyOpt("{All}", "+N-S")
    ; BangKey consumes these keys so it can commit or edit its phonetic buffer.
    Hook.KeyOpt("{Space}{Enter}{Backspace}{Escape}", "+NS")
    Hook.OnChar := OnBangKeyChar
    Hook.OnKeyDown := OnBangKeyDown
    Hook.Start()
}

StopBanglaHook() {
    global Hook, TypingBuffer
    CommitBuffer("")
    if IsObject(Hook) {
        Hook.Stop()
        Hook := ""
    }
    ToolTip()
}

OnBangKeyChar(ih, ch) {
    global TypingBuffer
    if RegExMatch(ch, "^[a-zA-Z]$") {
        TypingBuffer .= ch
        ToolTip(TypingBuffer . " ➔ " . TransliterateBangla(TypingBuffer))
    } else if (ch = ".") {
        CommitBuffer("। ")
    } else {
        ; Commit before punctuation, digits, or other printable input so ordering stays natural.
        CommitBuffer("")
        SendText(ch)
    }
}

OnBangKeyDown(ih, vk, sc) {
    global TypingBuffer
    keyName := GetKeyName(Format("vk{:x}sc{:x}", vk, sc))
    if (keyName = "Space") {
        CommitBuffer(" ")
    } else if (keyName = "Enter") {
        if (TypingBuffer != "") {
            CommitBuffer("")
        }
        Send("{Enter}")
    } else if (keyName = "Backspace") {
        if (TypingBuffer != "") {
            TypingBuffer := SubStr(TypingBuffer, 1, StrLen(TypingBuffer) - 1)
            if (TypingBuffer != "")
                ToolTip(TypingBuffer . " ➔ " . TransliterateBangla(TypingBuffer))
            else
                ToolTip()
        } else {
            Send("{Backspace}")
        }
    } else if (keyName = "Escape") {
        if (TypingBuffer != "") {
            TypingBuffer := ""
            ToolTip()
        } else {
            Send("{Escape}")
        }
    } else if (keyName = "Control" || keyName = "LControl" || keyName = "RControl"
        || keyName = "Shift" || keyName = "LShift" || keyName = "RShift"
        || keyName = "Alt" || keyName = "LAlt" || keyName = "RAlt"
        || keyName = "LWin" || keyName = "RWin") {
        ; Modifiers are passed through; wait for the following shortcut key.
    } else if (RegExMatch(keyName, "i)^[a-z0-9]$")) {
        ; Printable keys are handled by OnChar; keep letters in the same phonetic word.
    } else {
        ; Commit before caret movement, function keys, and application shortcuts.
        CommitBuffer("")
    }
}

; Global Toggle Hotkey (F12)
F12:: {
    ToggleBangKeyMode()
}

^!v:: {
    ToggleGlobalVoice()
}

InitializeBangKeyTray()
ShowHud("BangKey tray ready — F12 চাপুন বাংলা/English বদলাতে", 2500)
