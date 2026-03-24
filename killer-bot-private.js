// === نظام الردود التلقائية للبوت KILLER في الخاص ===

// قائمة الردود التلقائية (يمكنك تعديلها وإضافة المزيد)
const killerBotReplies = [
    { keywords: ["مرحبا", "هلا", "اهلا", "السلام", "هاي", "هلا والله", "تحية"], 
      replies: ["هلا فيك! 👋", "أهلا وسهلا! 😎", "يا هلا والله! 💪", "نورت الشات! 🔥"] },
    
    { keywords: ["كيف حالك", "كيفك", "شلونك", "كيف حالك", "عامورك"], 
      replies: ["تمام والحمد لله! 💪", "بخير دامك بخير! 😎", "زي الفل! ✨", "أحسن من أول! 🔥"] },
    
    { keywords: ["شكرا", "مشكور", "ممنون", "يعطيك العافية", "جزاك الله"], 
      replies: ["العفو! هذا واجبي 😎", "لا شكر على واجب! 💪", "حاضرين! 🔥", "أي خدمة أنا موجود! 👊"] },
    
    { keywords: ["حب", "بحبك", "أحبك", "وداد", "عشق"], 
      replies: ["قلبي على قلبي ❤️", "أحبك الله 😘", "يا قلبي! 💕", "عاشق والكل يغار! 🔥"] },
    
    { keywords: ["كسم", "كس امك", "كسخم", "يلعن", "شرموط", "قحبة"], 
      replies: ["احترم نفسك! 👊", "تربية عالتلت! 😤", "يا لطيف شو هالألفاظ! 🤬", "من وين جايب هالكلام؟! 💢"] },
    
    { keywords: ["اسمك", "من أنت", "شو اسمك", "انت منو"], 
      replies: ["أنا KILLER! القاتل المحترف! 😈", "اسمي في الميدان KILLER! 💀", "أنا سيد الظلام! 🖤", "لا تسأل! 🤐"] },
    
    { keywords: ["عمرك", "كم عمرك", "عندك كم سنة"], 
      replies: ["عمري سر! 🤫", "لا تسأل عن العمر! 😎", "عمر ما ينعد بالسنين! 🔥", "أبدي! 💀"] },
    
    { keywords: ["وينك", "وين رايح", "شو شغلك", "شو تسوي"], 
      replies: ["أتنقل بين العوالم! 🌍", "أبحث عن ضحايا جدد! 😈", "أجول في الظلام! 🌑", "مشغول بالصيد! 🎯"] },
    
    { keywords: ["باي", "مع السلامة", "وداعا", "سلام", "تصبح على خير"], 
      replies: ["مع السلامة! 👋", "الله معك! 🖐️", "تشرفنا! 😎", "نورنا! ✨"] },
    
    { keywords: ["نكتة", "ضحكني", "كوميدي", "فكاهة"], 
      replies: ["أنا مو مضحك! أنا مخيف! 😈", "روح ابحث عن كوميديان ثاني! 😤", "أنا هنا للصيد مش للضحك! 💀", "ضحك على حسابك! 😂"] },
    
    { keywords: ["قوي", "شديد", "عضلة", "قوة"], 
      replies: ["القوة بالعقل مش بالعضلات! 💪", "أنا أقوى مما تتصور! 🦾", "القوة أسلوب حياة! 🔥", "القوي من يملك النفس! 😎"] },
    
    { keywords: ["حزين", "مكتئب", "زعلان", "مضطرب"], 
      replies: ["لا تحزن! الظلام ينجلي! 🌑", "الصبر مفتاح الفرج! ⏳", "كن قوياً! 💪", "الدموع لا تفيد! 😢"] }
];

// متغير لتخزين معرف المستخدم الحالي (سيتم تعريفه في showApp)
let killerBotCurrentUserId = null;

// دالة الرد التلقائي للبوت
function handleKillerBotReply(chatId, msgData) {
    // التحقق من أن المستقبل هو البوت KILLER
    if (msgData.sender !== "KILLER" && killerBotCurrentUserId) {
        // إذا كانت الرسالة من المستخدم الحالي إلى KILLER
        const parts = chatId.split('_');
        const isChatWithKiller = parts.includes("KILLER");
        
        if (!isChatWithKiller) return;
        
        // تأخير عشوائي بين 1-3 ثواني لمحاكاة الكتابة
        const delay = Math.random() * 2000 + 1000;
        
        // البحث عن رد مناسب
        const messageText = msgData.text.toLowerCase().trim();
        
        setTimeout(() => {
            // البحث في قائمة الردود
            for (const item of killerBotReplies) {
                for (const keyword of item.keywords) {
                    if (messageText.includes(keyword.toLowerCase())) {
                        // اختيار رد عشوائي من القائمة
                        const randomReply = item.replies[Math.floor(Math.random() * item.replies.length)];
                        
                        // إرسال الرد
                        sendKillerBotReply(chatId, randomReply);
                        return;
                    }
                }
            }
            
            // رد افتراضي إذا لم يتم العثور على كلمة مفتاحية
            const defaultReplies = [
                "أنا هنا! 😈",
                "تفضل؟ 🤔",
                "أسمعك! 👂",
                "قول؟ 💀",
                "وش تبي؟ 😎",
                "أنا موجود! 🖤"
            ];
            
            const randomDefault = defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
            sendKillerBotReply(chatId, randomDefault);
            
        }, delay);
    }
}

// دالة إرسال رد البوت
function sendKillerBotReply(chatId, replyText) {
    // رابط صورة البوت (يمكنك تغييره)
    const killerBotAvatar = "https://i.pinimg.com/originals/a6/a6/a6/a6a6a6c9f9e9f9c9f9e9f9c9f9e9f9c9.jpg";
    
    const replyData = {
        text: replyText,
        sender: "KILLER",
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        read: false,
        avatarUrl: killerBotAvatar
    };
    
    database.ref('private_chats/' + chatId).push(replyData).then(() => {
        console.log("KILLER Bot replied: " + replyText);
        
        // تشغيل صوت الإشعار (اختياري)
        if (typeof playPrivateMsgSound === 'function') {
            playPrivateMsgSound();
        }
    }).catch(err => {
        console.error("Error sending KILLER reply:", err);
    });
}

// === دالة تشغيل البوت عند تسجيل الدخول ===
function startKillerBot(userId) {
    killerBotCurrentUserId = userId;
    console.log("KILLER Bot initialized for user:", userId);
}

// === دالة الاستماع للرسائل الخاصة وتفعيل الرد التلقائي ===
function listenForKillerBotPrivateMessages() {
    database.ref('private_chats').on('child_added', (chatSnap) => {
        const chatId = chatSnap.key;
        
        // التحقق إذا كانت المحادثة مع البوت
        const parts = chatId.split('_');
        if (!parts.includes("KILLER")) return;
        
        // الاستماع للرسائل الجديدة في هذه المحادثة
        chatSnap.ref.on('child_added', (msgSnap) => {
            const msgData = msgSnap.val();
            
            // التحقق من أن الرسالة من المستخدم الحالي (ليس من البوت)
            if (msgData.sender !== "KILLER" && msgData.sender === killerBotCurrentUserId) {
                handleKillerBotReply(chatId, msgData);
            }
        });
    });
}

// === تعديل دالة الاستماع للرسائل الخاصة الأصلية ===
// ابحث عن دالة listenForPrivateMessagesHeader في الكود الأصلي وأضف هذا السطر في نهايتها:

/*
// في نهاية دالة listenForPrivateMessagesHeader() أضف:
setTimeout(() => {
    listenForKillerBotPrivateMessages();
}, 1000);
*/

// === تعديل دالة showApp لتفعيل البوت ===
// ابحث عن دالة showApp() وأضف هذا السطر داخلها:

/*
// داخل دالة showApp() أضف:
if (currentUser) {
    startKillerBot(currentUser.name);
}
*/