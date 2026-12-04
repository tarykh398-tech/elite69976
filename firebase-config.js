// 1) انسخ إعدادات Firebase من Project settings > Your apps.
// 2) ضع بريدك في ADMIN_EMAIL كما هو في حساب Google.
const firebaseConfig = {
  apiKey: "ضع_API_KEY_هنا",
  authDomain: "ضع_PROJECT_ID.firebaseapp.com",
  projectId: "ضع_PROJECT_ID",
  storageBucket: "ضع_PROJECT_ID.appspot.com",
  messagingSenderId: "ضع_SENDER_ID",
  appId: "ضع_APP_ID"
};
const ADMIN_EMAIL = "ضع_بريدك_هنا@gmail.com";
const firebaseReady = Object.values(firebaseConfig).every(v => v && !String(v).includes("ضع_")) &&
  ADMIN_EMAIL && !ADMIN_EMAIL.includes("ضع_");
if (firebaseReady) firebase.initializeApp(firebaseConfig);
