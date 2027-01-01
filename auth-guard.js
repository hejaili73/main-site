/* =====================================================================
   حارس الدخول المشترك  ·  Hejaili Digital Repository
   ---------------------------------------------------------------------
   ضعه بجانب صفحات الموقع، واستدعِه في كل صفحة محمية بسطرين.
   لا تضعه في login.html.
   ===================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut, getIdToken, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDF3GHcEs-By2HQBpF0905LLdV6lV2wzO4",
    authDomain: "hejaili-ec4b9.firebaseapp.com",
    projectId: "hejaili-ec4b9",
    storageBucket: "hejaili-ec4b9.firebasestorage.app",
    messagingSenderId: "656532128742",
    appId: "1:656532128742:web:b6828996ab261bea6c8c27"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

function reveal() { document.documentElement.classList.add('auth-ready'); }

// الصفحة التي تريد أن يعود إليها الداخل تكتب اسمها في window.hejailiBack قبل هذا الملف، وغيرها يعود إلى الرئيسية.
// والتطبيق المثبت الذي يعرض الدخول داخله يضع window.hejailiLogin(دالة الدخول)، ويُستدعى بـ null بعد الدخول.
const loginPage = () => "login.html" + (window.hejailiBack ? "?next=" + encodeURIComponent(window.hejailiBack) : "");

onAuthStateChanged(auth, (user) => {
    if (!user) {
        if (window.hejailiLogin) window.hejailiLogin((email, password) => signInWithEmailAndPassword(auth, email, password));
        else window.location.replace(loginPage());
    } else {
        window.hejailiLogin?.(null);
        reveal();
    }
}, (err) => {
    console.error("Auth guard error:", err);
    reveal();
});

// تسجيل الخروج — اربطه بأي زر:  onclick="hejailiLogout()"
window.hejailiLogout = function () {
    signOut(auth).then(() => window.location.replace("login.html"));
};

// رمز المستخدم الحالي (يُستخدم عند الحاجة)
window.hejailiToken = async function () {
    const u = auth.currentUser;
    return u ? await getIdToken(u) : null;
};

// أدوات Firestore المشتركة (تستخدمها صفحات الأقسام للمزامنة السحابية)
window.hejailiFS = {
    docRef: (col, id) => doc(db, col, id),
    getDoc:    (ref)        => getDoc(ref),
    setDoc:    (ref, data)  => setDoc(ref, data),
    onSnapshot:(ref, cb)    => onSnapshot(ref, cb)
};

// قُطوف: زر حفظ العبارات في كل صفحة محمية. وإن تعذر تحميله فلا أثر على الدخول ولا على الصفحة
import("./notebook-clip.js").catch(() => {});

// أيقونة البحث الشامل في كل صفحة محمية، ومفتاح / . وإن تعذر تحميلها فلا أثر على الدخول ولا على الصفحة
import("./search-button.js").catch(() => {});

// سهم الصعود إلى أعلى الصفحة، بالطريقة نفسها
import("./to-top.js").catch(() => {});

// مدة القراءة: عدّاد لا يظهر منه شيء في الصفحة، وما لا يُحسب مذكور أوله. بالطريقة نفسها
import("./reading-time.js").catch(() => {});
