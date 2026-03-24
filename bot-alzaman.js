// === ملف بوت الزمن الجميل (bot-alzaman.js) ===

const BOT_NAME = "بوت الزمن الجميل";
const BOT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/c/cb/WhatsApp-BOT-Image-2_2.gif";

// قائمة الرسائل العشوائية للبوت
const botMessages = [
  "صباح الخير يا أجمل أعضاء 🌹",
  "كيف حالكم جميعاً؟",
  "أغنية اليوم: أم كلثوم - ألف ليلة وليلة 🎵",
  "أذا لم يشتغل الراديوا أضغط على ,تبديل المحطة🎵",
  "من يريد سماع أغنية من الزمن الجميل؟",
  "تذكير: المحافظة على الآداب العامة واجب ❤️",
  "أجمل ما قيل في الحب: الحب لا يعرف المستحيل",
  "مرحباً بالضيف الجديد 🌹",
  "نكتة اليوم: لماذا يضع المغني قبعة؟ لكي لا يهرب اللحن 😂",
  "حكمة اليوم: الصبر مفتاح الفرج ✨",
  "لتعديل اللون او الخط وحجمة اضغط على زر التعديل ✍️ لتجد صندوق تعليمات يخبرك بأي لون تريده او اي شكل",
  "لا تنسوا الاستماع للراديو 📻",
  "لا تبخل على صديقك واشتريله هدية من المتجر حتا يزداد حبه لك",
  "💎 اجمع الماسات وأرسل هدايا رائعة لأصدقائك"
];

let botInterval;

// دالة بدء تشغيل البوت
function startBotAlzaman() {
  if (botInterval) clearInterval(botInterval);
  
  // [جديد] تسجيل بيانات البوت في قاعدة البيانات لظهورها في البروفايل
  registerBotProfile();

  // إرسال رسالة ترحيبية
  // ملاحظة: 300 تعني 0.3 ثانية، و 300000 تعني 5 دقائق (عدلتها لتكون منطقية أكثر)
  setTimeout(() => sendBotMessage("مرحباً بكم في غرفة الزمن الجميل 🌹"), 5000);
  
  // تكرار إرسال الرسائل كل 15 دقيقة (900000 مللي ثانية)
  botInterval = setInterval(() => {
    const randomIndex = Math.floor(Math.random() * botMessages.length);
    sendBotMessage(botMessages[randomIndex]);
  }, 900000); 
}

// [جديد] دالة لتسجيل بيانات البوت في Firebase لظهورها في البروفايل
function registerBotProfile() {
  if (typeof database !== 'undefined') {
    // التحقق من وجود حساب للبوت وتحديث صورته
    const botRef = database.ref("users/" + BOT_NAME);
    
    // نستخدم update لعدم مسح بيانات أخرى إن وجدت، وإنشاء الحساب إن لم يكن موجوداً
    botRef.update({
      profile: {
        avatar: BOT_AVATAR,
        bio: "أنا بوت آمدكم بالترحيب والنصائح في غرفة الزمن الجميل ❤️",
        cover: "" // يمكنك إضافة خلفية إن أردت
      },
      // إضافة بيانات حالة لكي يظهر البوت في قائمة المتصلين إذا أحببت
      status: {
        online: true,
        lastSeen: firebase.database.ServerValue.TIMESTAMP
      }
    });
  }
}

// دالة إرسال رسالة البوت لقاعدة البيانات
function sendBotMessage(text) {
  // التأكد من أن قاعدة البيانات معرفة (firebase) قبل الإرسال
  if (typeof database !== 'undefined') {
    database.ref("messages").push({
      text: text,
      type: "sent",
      sender: BOT_NAME,
      isBot: true,
      avatarUrl: BOT_AVATAR, // هذا يظهر الصورة في الشات بجانب الرسالة
      timestamp: firebase.database.ServerValue.TIMESTAMP,
    });
  } else {
    console.error("خطأ: قاعدة البيانات غير معرفة، تأكد من تحميل firebase قبل البوت.");
  }
}