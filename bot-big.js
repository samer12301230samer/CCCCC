// ==========================================
// === كود بوت BOT-BIG (المساعد المالي) ===
// ==========================================

const BOT_BIG_NAME = "BOT-BIG";
const BOT_AVATAR = "https://i.pinimg.com/originals/13/5d/5f/135d5f9bd4bf86909a9b5aee996a7441.gif";
const TRIGGER_KEYWORD = "اريد مساعدة";
const GIFT_AMOUNT = 100000;
const DEDUCTION_AMOUNT = 15;
const DEDUCTION_INTERVAL = 60000; // دقيقة واحدة
const MAX_DEDUCTION_TOTAL = 60;

// متغيرات النظام
let bigBotInterval = null;

// دالة التشغيل الرئيسية
function startBotBig() {
    // 1. التأكد من أن البوت موجود في قاعدة البيانات و "متصل"
    ensureBotIsOnline();

    // 2. الاستماع للرسائل العامة
    listenForBigBotMessages();
}

// [تعديل] ضمان وجود البوت وكونه "أونلاين" باستمرار
function ensureBotIsOnline() {
    const botRef = database.ref('users/' + BOT_BIG_NAME);
    
    // إنشاء البيانات الأساسية
    const botData = {
        diamonds: 999999999, // رصيد وهمي كبير
        joinDate: Date.now(),
        profile: { 
            avatar: BOT_AVATAR, 
            bio: "🤖 بوت مساعد مالي. اكتب 'اريد مساعدة' لأحصل على منحة!", 
            cover: "" 
        },
        status: { online: true, lastSeen: firebase.database.ServerValue.TIMESTAMP },
        badge: "https://emoji.discadia.com/emojis/bcb3787c-6b0-49b8-8d9f-4e96b93a6d22.gif"
    };

    // نستخدم set بدلاً من once لنضمن التحديث المستمر
    botRef.set(botData).then(() => {
        console.log("BOT-BIG is now active and visible.");
        
        // إضافة الشارة للكاش
        usersBadgesCache[BOT_BIG_NAME] = "https://emoji.discadia.com/emojis/bcb3787c-6b0-49b8-8d9f-4e96b93a6d22.gif";
        
        // تحديث القائمة فوراً (إذا كانت مفتوحة)
        if (typeof loadConnectedUsers === 'function') loadConnectedUsers();
    });
    
    // منع البوت من أن يصبح "أوفلاين" أبداً (مراقبة)
    database.ref('.info/connected').on('value', (snap) => {
        if (snap.val() === true) {
            botRef.child('status').set({ online: true, lastSeen: firebase.database.ServerValue.TIMESTAMP });
        }
    });
}

// الاستماع للرسائل
function listenForBigBotMessages() {
    database.ref('messages').on('child_added', (snap) => {
        const msg = snap.val();
        if (!msg || !msg.text || msg.sender === BOT_BIG_NAME) return;

        if (msg.text.trim().toLowerCase().includes(TRIGGER_KEYWORD)) {
            handleBigBotRequest(msg.sender);
        }
    });
}

// معالجة طلب المساعدة
function handleBigBotRequest(username) {
    if (username === "MASTER" || username === "SYSTEM_ADMIN" || username === BOT_BIG_NAME) return;

    const helpRef = database.ref('help_big/' + username);
    helpRef.once('value', (snap) => {
        const data = snap.val() || {};
        const now = Date.now();

        if (data.active_deduction) {
            sendBigBotMessage(`⚠️ عذراً ${username}، لديك سداد نشط حالياً. يجب اكتمال السداد أولاً.`);
            return;
        }

        // 1. إرسال الجواهر
        database.ref('users/' + username + '/diamonds').transaction(d => (d || 0) + GIFT_AMOUNT);

        // 2. إرسال رسالة خاصة
        sendBigBotPrivateMessage(username, `🎉 تهانينا! تم إهداؤك ${formatNumber(GIFT_AMOUNT)} جوهرة!\n⚠️ تنبيه: سيتم خصم ${DEDUCTION_AMOUNT} جوهرة كل دقيقة حتى استرداد ${MAX_DEDUCTION_TOTAL} جوهرة.`);

        // 3. رسالة عامة
        sendBigBotMessage(`🤖 تم إرسال منحة طارئة إلى ${username} قدرها ${formatNumber(GIFT_AMOUNT)} 💎`);

        // 4. تسجيل عملية السداد
        helpRef.set({
            last_request: now,
            active_deduction: true,
            total_deducted: 0,
            start_time: now,
            next_deduction_time: now + DEDUCTION_INTERVAL
        });
    });
}

// نظام السحب التلقائي
function startBigBotDeductionMonitor() {
    bigBotInterval = setInterval(() => {
        database.ref('help_big').once('value', (snap) => {
            snap.forEach(userSnap => {
                const username = userSnap.key;
                const data = userSnap.val();

                if (data && data.active_deduction) {
                    const now = Date.now();
                    if (now >= data.next_deduction_time && data.total_deducted < MAX_DEDUCTION_TOTAL) {
                        
                        database.ref('users/' + username + '/diamonds').transaction(d => Math.max(0, (d || 0) - DEDUCTION_AMOUNT));
                        
                        let newTotal = (data.total_deducted || 0) + DEDUCTION_AMOUNT;
                        
                        if (newTotal >= MAX_DEDUCTION_TOTAL) {
                            userSnap.ref.update({ total_deducted: newTotal, active_deduction: false });
                            sendBigBotPrivateMessage(username, `✅ تم اكتمال السداد بنجاح! شكراً لتعاونك.`);
                        } else {
                            userSnap.ref.update({ total_deducted: newTotal, next_deduction_time: now + DEDUCTION_INTERVAL });
                        }
                    }
                }
            });
        });
    }, 1000);
}

// إرسال رسالة بوت للشات العام (Bot Message)
function sendBigBotMessage(text) {
    database.ref('messages').push({
        text: text,
        type: 'sent',
        sender: BOT_BIG_NAME,
        isBot: true, // هذا مهم ليتم التعامل معها كرسالة بوت في الـ renderMessage
        avatarUrl: BOT_AVATAR,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });
}

// إرسال رسالة خاصة
function sendBigBotPrivateMessage(targetUser, text) {
    const chatId = getChatId(BOT_BIG_NAME, targetUser); // استخدام دالة getChatId الموجودة في الـ index
    database.ref("private_chats/" + chatId).push({
        text: text,
        sender: BOT_BIG_NAME,
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        read: false
    });
}