/**
 * === بوت الإهداءات الجماعية (SAM BOT) ===
 * يقوم بإرسال رسائل خاصة وإهداء جواهر لجميع المتصلين كل دقيقة واحدة.
 */

(function() {
    // إعدادات البوت
    const BOT_CONFIG = {
        name: "SAM",               // تم تغيير الاسم إلى SAM
        avatar: "https://cdn3.emoji.gg/emojis/28215-sparklycrystal.gif",
        interval: 2,          // دقيقة واحدة (60,000 مللي ثانية)
        adminController: "MASTER"
    };

    // قائمة رسائل الترحيب العشوائية
    const GIFT_MESSAGES = [
        "✨ SAM يوزع الحب! لقد حصلت على حصتك من الجواهر.",
        "🎁 وصلت هدية من SAM لجميع المتصلين!",
        "🌟 SAM يقول: الجميع يستحق المكافأة. استمتع!",
        "💫 هدية من SAM! لأنكم أعضاء رائعون.",
        "💎 SAM أودع الجواهر في حسابك. شكراً لتواجدك!"
    ];

    // قائمة قيم الجوائز المطلوبة (20, 50, 100, 30, 60)
    const REWARD_VALUES = [20, 30, 50, 60, 100];

    // دالة مساعدة للاختيار العشوائي
    function getRandomItem(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    // دالة إرسال رسالة خاصة للمستخدم
    function sendPrivateBotMessage(targetUser, text) {
        if (!window.currentUser || !window.database) return;
        
        const chatId = [targetUser, BOT_CONFIG.name].sort().join("_");
        const messageData = {
            text: text,
            sender: BOT_CONFIG.name,
            receiver: targetUser,
            timestamp: firebase.database.ServerValue.TIMESTAMP,
            read: false,
            isBot: true,
            avatarUrl: BOT_CONFIG.avatar
        };

        window.database.ref("private_chats/" + chatId).push(messageData);
    }

    // دالة إضافة الجواهر للمستخدم
    function giftDiamondsToUser(targetUser, amount) {
        if (!window.database) return;
        const userRef = window.database.ref("users/" + targetUser + "/diamonds");
        userRef.transaction((current) => {
            return (current || 0) + amount;
        });
    }

    // === [جديد] دالة إظهار إشعار للمستخدم (Toast Notification) ===
    function showUserNotification(targetUser, amount) {
        // هذا الكود سيعمل فقط إذا كان المستخدم الحالي هو المستهدف
        if (window.currentUser && window.currentUser.name === targetUser) {
            
            // إنشاء عنصر الإشعار
            const toast = document.createElement('div');
            toast.className = 'bot-toast-notification';
            toast.innerHTML = `
                <img src="${BOT_CONFIG.avatar}" style="width:30px; height:30px; border-radius:50%; margin-left:10px;">
                <div style="flex:1; text-align:right;">
                    <strong style="color:#fff; display:block;">${BOT_CONFIG.name}</strong>
                    <span style="font-size:12px; color:#ddd;">وصلتك هدية: +${amount} 💎</span>
                </div>
            `;

            // إضافة التنسيق (CSS) مباشرة إذا لم يكن موجوداً
            if (!document.getElementById('bot-toast-style')) {
                const style = document.createElement('style');
                style.id = 'bot-toast-style';
                style.innerHTML = `
                    .bot-toast-notification {
                        position: fixed; bottom: 20px; left: 20px;
                        background: linear-gradient(45deg, #232526, #444);
                        color: #fff; padding: 10px 20px;
                        border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                        display: flex; align-items: center; z-index: 99999;
                        animation: slideInUp 0.5s ease-out;
                        border-right: 4px solid #ffca28;
                        font-family: 'Amiri', serif;
                    }
                    @keyframes slideInUp {
                        from { transform: translateY(100px); opacity: 0; }
                        to { transform: translateY(0); opacity: 1; }
                    }
                `;
                document.head.appendChild(style);
            }

            // إضافة الإشعار للصفحة
            document.body.appendChild(toast);

            // إزالة الإشعار بعد 5 ثواني
            setTimeout(() => {
                toast.style.animation = "slideInUp 0.5s ease-out reverse";
                setTimeout(() => toast.remove(), 500);
            }, 5000);
        }
    }

    // الدالة الرئيسية: إهداء الجميع
    function runMassGiftCycle() {
        console.log("[SAM BOT] بدء دورة الإهداء الجماعي...");

        window.database.ref("users").once("value", (snapshot) => {
            if (!snapshot.exists()) return;

            let onlineUsers = [];
            
            snapshot.forEach((child) => {
                const username = child.key;
                const data = child.val();
                
                // تجميع المتصلين فقط
                if (data.status && data.status.online && username !== BOT_CONFIG.name && username !== "SYSTEM_ADMIN") {
                    onlineUsers.push(username);
                }
            });

            if (onlineUsers.length === 0) {
                console.log("[SAM BOT] لا يوجد مستخدمين متصلين حالياً.");
                return;
            }

            console.log(`[SAM BOT] جاري إهداء ${onlineUsers.length} مستخدم متصل...`);

            onlineUsers.forEach((username) => {
                
                const rewardAmount = getRandomItem(REWARD_VALUES);
                const giftMessage = `${getRandomItem(GIFT_MESSAGES)}\n\n🎁 لقد ربحت: ${rewardAmount} جوهرة!`;
                
                giftDiamondsToUser(username, rewardAmount);
                sendPrivateBotMessage(username, giftMessage);
                
                // استدعاء الإشعار المرئي للمستخدم
                showUserNotification(username, rewardAmount);
            });

            // رسالة في الشات العام (اختياري)
            window.database.ref("messages").push({
                text: `🎉 SAM قام بتوزيع هدايا عشوائية على ${onlineUsers.length} عضو متصل حالياً! افتح رسائلك الخاصة.`,
                sender: "SYSTEM_ADMIN",
                isSystem: true,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            });
        });
    }

    // تشغيل البوت عند تسجيل الدخول
    const originalShowApp = window.showApp;
    window.showApp = function() {
        originalShowApp();

        // تشغيل من جهاز الماستر فقط لمنع التكرار
        if (window.currentUser && window.currentUser.name === BOT_CONFIG.adminController) {
            console.log("[SAM BOT] تم تفعيل البوت بواسطة الماستر.");
            setInterval(runMassGiftCycle, BOT_CONFIG.interval);
        }
    };

})();