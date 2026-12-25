(function(){
  const D = {
    es: ['🇪🇸 Español', 'Mensajería en la nube segura', 'Borrar cuenta definitivamente', 'Llamando a ', 'Llamada entrante...'],
    en: ['🇬🇧 English', 'Messages in the secure cloud', 'Delete account permanently', 'Calling ', 'Incoming call...'],
    fr: ['🇫🇷 Français', 'Messagerie dans le cloud sécurisé', 'Supprimer le compte définitivement', 'Appel de ', 'Appel entrant...'],
    ar: ['🇲🇦 العربية', 'مراسلة في السحابة الآمنة', 'حذف الحساب نهائياً', 'جارٍ الاتصال بـ ', 'مكالمة واردة...'],
    dar: ['🇲🇦 الدارجة', 'ميساجات ف السحابة الآمنة', 'مسح الكونط نهائيا', 'كيتاصل بـ ', 'مكالمة جاية...'],
    ber: ['ⵣ ⵜⴰⵎⴰⵣⵉⵖⵜ', 'ⵉⵣⵏⴰⵏ ⴷⴻⴳ ⵓⵙⵉⴳⵏⴰ', 'Kkes amiḍan i lebda', 'Asiwel i ', 'Asiwel d-yusan...'],
    ru: ['🇷🇺 Русский', 'Сообщения в защищенном облаке', 'Удалить аккаунт навсегда', 'Звонок ', 'Входящий звонок...'],
    uk: ['🇺🇦 Українська', 'Повідомлення у захищеній хмарі', 'Видалити акаунт назавжди', 'Дзвінок ', 'Вхідний дзвінок...']
  };
  Object.assign(D, {
    be: ['🇧🇾 Беларуская', 'Паведамленні ў бяспечным воблаку', 'Выдаліць акаўнт назаўжды', 'Званок ', 'Уваходны званок...'],
    ro: ['🇷🇴 Română', 'Mesagerie în cloud securizat', 'Șterge contul definitiv', 'Se apelează ', 'Apel primit...'],
    tr: ['🇹🇷 Türkçe', 'Güvenli bulutta mesajlaşma', 'Hesabı kalıcı olarak sil', 'Aranıyor: ', 'Gelen arama...'],
    ko: ['🇰🇷 한국어', '안전한 클라우드 메시징', '계정 영구 삭제', '통화 중: ', '수신 전화...'],
    ja: ['🇯🇵 日本語', '安全なクラウドメッセージング', 'アカウントを完全に削除', '発信中: ', '着信中...'],
    de: ['🇩🇪 Deutsch', 'Nachrichten in der sicheren Cloud', 'Konto dauerhaft löschen', 'Anruf bei ', 'Eingehender Anruf...'],
    it: ['🇮🇹 Italiano', 'Messaggistica nel cloud sicuro', 'Elimina account definitivamente', 'Chiamata a ', 'Chiamata in arrivo...'],
    pt: ['🇧🇷 Português', 'Mensagens na nuvem segura', 'Excluir conta permanentemente', 'Ligando para ', 'Chamada recebida...']
  });
    Object.assign(D, {
    zh: ["🇨🇳 中文", "安全云端即时通讯", "永久删除账号", "正在呼叫 ", "来电..."],
    hi: ["🇮🇳 हिन्दी", "सुरक्षित क्लाउड में संदेश", "खाता स्थायी रूप से हटाएं", "कॉल हो रही है: ", "इनकमिंग कॉल..."],
    pl: ["🇵🇱 Polski", "Wiadomości w bezpiecznej chmurze", "Usuń konto na stałe", "Dzwonienie do ", "Połączenie przychodzące..."],
    nl: ["🇳🇱 Nederlands", "Berichten in de veilige cloud", "Account definitief verwijderen", "Bellen naar ", "Inkomende oproep..."],
    sv: ["🇸🇪 Svenska", "Meddelanden i det säkra molnet", "Radera konto permanent", "Ringer ", "Inkommande samtal..."],
    el: ["🇬🇷 Ελληνικά", "Μηνύματα στο ασφαλές cloud", "Οριστική διαγραφή λογαριασμού", "Κλήση προς ", "Εισερχόμενη κλήση..."],
    cs: ["🇨🇿 Čeština", "Zprávy v zabezpečeném cloudu", "Trvale smazat účet", "Volání ", "Příchozí hovor..."],
    hu: ["🇭🇺 Magyar", "Üzenetek a biztonságos felhőben", "Fiók végleges törlése", "Hívás: ", "Bejövő hívás..."]
  });
    Object.assign(D, {
    he: ["🇮🇱 עברית", "הודעות בענן המאובטח", "מחק חשבון לצמיתות", "מתקשר אל ", "שיחה נכנסת..."],
    fa: ["🇮🇷 فارسی", "پیام‌رسانی در ابر امن", "حذف دائمی حساب", "در حال تماس با ", "تماس ورودی..."],
    id: ["🇮🇩 Indonesia", "Pesan di cloud yang aman", "Hapus akun secara permanen", "Memanggil ", "Panggilan masuk..."],
    vi: ["🇻🇳 Tiếng Việt", "Nhắn tin trên đám mây an toàn", "Xóa tài khoản vĩnh viễn", "Đang gọi ", "Cuộc gọi đến..."],
    th: ["🇹🇭 ไทย", "ส่งข้อความบนคลาวด์ที่ปลอดภัย", "ลบบัญชีอย่างถาวร", "กำลังโทรหา ", "สายเรียกเข้า..."],
    sw: ["🇰🇪 Kiswahili", "Ujumbe katika wingu salama", "Futa akaunti kabisa", "Inapiga simu ", "Simu inayoingia..."],
    ca: ["🇪🇸 Català", "Missatgeria al núvol segur", "Esborra el compte definitivament", "Trucant a ", "Trucada entrant..."],
    gl: ["🇪🇸 Galego", "Mensaxería na nube segura", "Borrar conta definitivamente", "Chamando a ", "Chamada entrante..."]
  });
  function llenarSelects() {
    document.querySelectorAll('select').forEach(sel => {
      Object.entries(D).forEach(([k, v]) => {
        if (!Array.from(sel.options).some(o => o.value === k || o.text.includes(v[0].slice(3)))) {
          const opt = document.createElement('option'); opt.value = k; opt.textContent = v[0]; sel.appendChild(opt);
        }
      });
    });
  }
  function getLang() {
    const sel = Array.from(document.querySelectorAll('select')).find(s => s.offsetParent !== null) || document.querySelector('select');
    if (!sel) return 'es';
    if (D[sel.value]) return sel.value;
    const t = (sel.value + ' ' + (sel.options[sel.selectedIndex]?.text || '')).toLowerCase();
    for (const [k, v] of Object.entries(D)) if (t.includes(v[0].slice(3).toLowerCase()) || t.includes(k)) return k;
    if (t.includes('tzm') || t.includes('amaz') || t.includes('rif') || t.includes('bereb')) return 'ber';
    return 'es';
  }
  setInterval(() => {
    llenarSelects();
    const d = D[getLang()] || D.es;
    const sub = document.getElementById('m-sub'); if (sub) sub.textContent = d[1];
    const bDel = document.getElementById('btn-del-acc'); if (bDel) bDel.textContent = d[2];
    const ct = document.getElementById('c-t'); if (ct && ct.textContent.startsWith('Llamando a ')) ct.textContent = d[3] + ct.textContent.slice(11);
    const ce = document.getElementById('c-e'); if (ce && ce.textContent === 'Llamada entrante...') ce.textContent = d[4];
  }, 350);
})();
