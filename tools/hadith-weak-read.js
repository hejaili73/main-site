/* قراءة كتب «المشهور الذي لا يصح» من OpenITI. يستعمله hadith-weak.js. لا يُشغَّل وحده.
   كل كتاب يُقسم إلى مواضع: رقم الحديث فيه أو صفحته، ونصه. والأسماء في BOOKS: اسم الملف في مجلد المصادر، وصاحبه، واسمه، ونسخته. */
'use strict';
const fs = require('fs'), path = require('path');
const BOOKS = {
    maqasid: { who: 'السخاوي', t: 'المقاصد الحسنة', by: 'n', r: '0925AH', f: '0902Sakhawi.MaqasidHasana.Shamela0023177-ara1' },
    durar: { who: 'السيوطي', t: 'الدرر المنتثرة', by: 'n', r: '0925AH', f: '0911Suyuti.DurarMuntathira.Shamela0021542-ara1' },
    jami: { who: 'الألباني', t: 'صحيح وضعيف الجامع الصغير', by: 'n', r: '0925AH', f: '0911Suyuti.SahihWaDacif.Shamela0021659-ara1' },
    laali: { who: 'السيوطي', t: 'اللآلئ المصنوعة', by: 'p', r: '0925AH', f: '0911Suyuti.LaaliMasnuca.Shamela0006062-ara1' },
    manar: { who: 'ابن القيم', t: 'المنار المنيف', by: 'n', r: '0775AH', f: '0751IbnQayyimJawziyya.ManarMunif.Shamela0008566-ara1' },
    mawduat: { who: 'ابن الجوزي', t: 'الموضوعات', by: 'p', r: '0600AH', f: '0597IbnJawzi.Mawducat.Shamela0000882-ara1' },
    ilal: { who: 'ابن الجوزي', t: 'العلل المتناهية', by: 'p', r: '0600AH', f: '0597IbnJawzi.CilalMutanahiyya.Shamela0007351-ara1' },
    talkhis: { who: 'الذهبي', t: 'تلخيص الموضوعات', by: 'n', r: '0750AH', f: '0748Dhahabi.TalkhisMawducatIbnJawzi.Shamela0006068-ara1' },
    qussas: { who: 'ابن تيمية', t: 'أحاديث القصاص', by: 'n', r: '0750AH', f: '0728IbnTaymiyya.AhadithQussas.Shamela0022812-ara1' },
    saghani: { who: 'الصغاني', t: 'الموضوعات', by: 'n', r: '0650AH', f: '0650IbnMuhammadRadiDinSaghani.Mawducat.Shamela0006070-ara1' },
    zarkashi: { who: 'الزركشي', t: 'التذكرة في الأحاديث المشتهرة', by: 'p', one: 1, r: '0800AH', f: '0794BadrDinZarkashi.TadhkiraFiAhadithMashhura.Shamela0006061-ara1' },
    tanzih: { who: 'ابن عراق', t: 'تنزيه الشريعة', by: 'p', r: '0975AH', f: '0963IbnMuhammadIbnCiraqKanani.TanzihSharica.Shamela0001432-ara1' },
    fattani: { who: 'الفتني', t: 'تذكرة الموضوعات', by: 'p', one: 1, r: '1000AH', f: '0986IbnCaliFattani.TadhkiratMawducat.Shamela0012738-ara1' },
    qari: { who: 'القاري', t: 'الأسرار المرفوعة', by: 'n', r: '1025AH', f: '1014MullaCaliQari.AsrarMarfuca.Shamela0006056-ara1' },
    masnu: { who: 'القاري', t: 'المصنوع', by: 'n', r: '1025AH', f: '1014MullaCaliQari.MawducatSughra.Shamela0006064-ara1' },
    jidd: { who: 'الغزي العامري', t: 'الجد الحثيث', by: 'n', r: '1150AH', f: '1143IbnCabdKarimGhazziCamiri.JiddHathith.Shamela0006077-ara1' },
    kashf: { who: 'العجلوني', t: 'كشف الخفاء', by: 'n', r: '1175AH', f: '1162IbnMuammadAbuFidaCajluni.KashfKhafa.Shamela0000856-ara1' },
    shawkani: { who: 'الشوكاني', t: 'الفوائد المجموعة', by: 'p', g: 1, one: 1, r: '1275AH', f: '1255Shawkani.FawaidMajmuca.Shamela0002671-ara1' },
    hut: { who: 'الحوت', t: 'أسنى المطالب', by: 'n', r: '1300AH', f: '1277IbnDarwishHut.AsnaMatalib.Shamela0006076-ara1' },
    adab: { who: 'الألباني', t: 'ضعيف الأدب المفرد', by: 'n', r: '1425AH', f: '1420MuhammadNasirDinAlbani.DacifAdabMufrad.Shamela0001346-ara1' },
    tirm: { who: 'الألباني', t: 'صحيح وضعيف سنن الترمذي', by: 'n', r: '1425AH', f: '1420MuhammadNasirDinAlbani.SahihWaDacifSunanTirmidhi.Shamela0000782-ara1' },
    ibnbaz: { who: 'ابن باز', t: 'مجموع فتاوى ابن باز', by: 'p', r: '1425AH', f: '1420IbnBaz.MajmucFatawa.Shamela0021537-ara1' },
    uthaymin: { who: 'ابن عثيمين', t: 'مجموع فتاوى ابن عثيمين', by: 'p', r: '1425AH', f: '1421MuhammadCuthaymin.MajmucFatawa.Shamela0012293-ara1' }
};
const fold = (s) => s.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\ufeff]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ىئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ء/g, '').replace(/ﷺ/g, ' صلي الله عليه وسلم ').replace(/[^ا-ي0-9]+/g, ' ').trim();
const tidy = (s) => s.replace(/ms\d+/g, ' ').replace(/@\w+@/g, ' ').replace(/#/g, ' ').replace(/\s+/g, ' ').replace(/ ([،.:؛)»])/g, '$1').trim();
// المواضع: n رقم الحديث في الكتاب (إن كان مرقمًا)، p الجزء والصفحة كما في النسخة، t النص
const entries = (dir, k) => {
    const B = BOOKS[k], raw = fs.readFileSync(path.join(dir, k + '.txt'), 'utf8').split('#META#Header#End#')[1].replace(/\n~~/g, ' ').split('\n'), out = []; let n = 0, cur = null, buf = [];
    const shut = (p) => { for (const e of buf) if (!e.p) e.p = p; buf = []; };
    const open = (t) => { cur = { k, n, p: '', t: '' }; out.push(cur); buf.push(cur); add(t); };
    const add = (t) => { let m; while ((m = t.match(/PageV(\d+)P(\d+)/))) { cur.t += ' ' + t.slice(0, m.index); shut(+m[2] ? `${+m[1]}/${+m[2]}` : ''); t = t.slice(m.index + m[0].length); } cur.t += ' ' + t; };
    for (let l of raw) {
        const h = l.match(/^###\s*[|$]+\s*:?\s*(?:\**\s*:?\s*)?(\d+)\s*-\s*(.*)$/);
        if (h) { n = +h[1]; open(h[2]); continue; }
        if (/^###/.test(l) && k === 'jami' && cur) { cur.t += ' ¦ '; continue; }
        if (/^###/.test(l) && B.by === 'n' && cur && /\[ص/.test(l)) continue;
        if (/^###/.test(l)) { if (B.by === 'n') n = 0; open(l.replace(/^###\s*[|$]*/, '')); continue; }
        if (/^# PageV/.test(l) || !cur) { if (!cur) open(''); add(l.replace(/^#/, '')); continue; }
        if (B.by === 'p' && !B.g && /^# /.test(l)) { open(l.slice(1)); continue; }
        add(l.replace(/^#/, ' '));
    }
    for (const e of out) { e.t = tidy(e.t); e.f = ' ' + fold(e.t) + ' '; } return out.filter(e => e.t);
};
module.exports = { BOOKS, entries, fold, tidy };
