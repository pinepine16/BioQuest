import { TopicKey } from "./types";

import digestiveImg from "./assets/images/digestive_system_pixel_art_1782358945699.jpg";
import cellImg from "./assets/images/cell_structure_pixel_art_1782358959928.jpg";
import ecosystemImg from "./assets/images/ecosystem_pixel_art_1782358975420.jpg";

import classificationImg from "./assets/images/classification_pixel_art_1782834863155.jpg";
import pollutionImg from "./assets/images/pollution_pixel_art_1782834878574.jpg";
import globalWarmingImg from "./assets/images/global_warming_pixel_art_1782834900745.jpg";
import plantImg from "./assets/images/plant_structure_pixel_art_1782834914982.jpg";
import circulatoryImg from "./assets/images/circulatory_system_pixel_art_1782834929650.jpg";
import respiratoryImg from "./assets/images/respiratory_system_pixel_art_1782834946491.jpg";
import excretoryImg from "./assets/images/excretory_system_pixel_art_1782834962600.jpg";
import reproductiveImg from "./assets/images/reproductive_system_pixel_art_1782834977655.jpg";
import reproductionMethodsImg from "./assets/images/reproduction_methods_pixel_art_1782834989993.jpg";
import geneticsDnaImg from "./assets/images/genetics_dna_pixel_art_1782835012306.jpg";
import biotechImg from "./assets/images/biotechnology_pixel_art_1782835026523.jpg";
import atomsMoleculesImg from "./assets/images/atoms_molecules_pixel_art_1782835041262.jpg";
import soilEcologyImg from "./assets/images/soil_ecology_pixel_art_1782835056978.jpg";


export interface RoleInfo {
  id: string;
  title: string;
  emoji: string;
  description: string;
}

export interface TopicInfo {
  key: TopicKey;
  title: string;
  roles: RoleInfo[];
  description: string;
  gradient: string;
  accentColor: string;
  borderColor: string;
  badgeColor: string;
  bgImage: string;
  stages: string[];
}

export const TOPICS: Record<TopicKey, TopicInfo> = {
  klasifikasi: {
    key: "klasifikasi",
    title: "Klasifikasi Makhluk Hidup",
    roles: [
      {
        id: "kunci_dikotom",
        title: "Kunci Dikotom Pencari Identitas",
        emoji: "🔑",
        description: "Mencari ciri khas spesies tumbuhan atau hewan misterius dan mengelompokkannya secara taksonomi ke dalam kingdom yang tepat."
      },
      {
        id: "bakteri_purba",
        title: "Bakteri Purba (Archaebacteria)",
        emoji: "🌋",
        description: "Pionir tangguh yang bertahan hidup di kawah gunung berapi aktif bersuhu ekstrem dan berkadar asam super tinggi."
      },
      {
        id: "spora_penicillium",
        title: "Spora Jamur Penicillium",
        emoji: "🍄",
        description: "Misi memproduksi cairan antibiotik penisilin alami untuk menghalau serangan bakteri patogen di sekitarmu."
      }
    ],
    description: "Petualangan mengelompokkan jutaan keunikan makhluk hidup di bumi menggunakan sistem lima kingdom dan kunci identifikasi dikotomis.",
    gradient: "from-emerald-950/40 via-green-950/40 to-slate-950",
    accentColor: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    bgImage: classificationImg,
    stages: [
      "Observasi Spesimen",
      "Kunci Determinasi",
      "Sistem Monera & Protista",
      "Dunia Fungi (Jamur)",
      "Kingdom Plantae",
      "Kingdom Animalia",
      "Tata Nama Binomial"
    ]
  },
  organisasi: {
    key: "organisasi",
    title: "Sistem Organisasi Kehidupan",
    roles: [
      {
        id: "mitokondria",
        title: "Mitokondria sang Reaktor Energi",
        emoji: "🔋",
        description: "Memecah glukosa dengan oksigen untuk memproduksi ATP demi memasok seluruh aktivitas selular kehidupan."
      },
      {
        id: "leukosit_patroli",
        title: "Sel Darah Putih (Leukosit) Patroli",
        emoji: "🛡️",
        description: "Berpatroli di sepanjang dinding jaringan epitel lambung untuk menyergap bakteri penyusup."
      },
      {
        id: "kloroplas_pabrik",
        title: "Kloroplas Pabrik Fotosintesis",
        emoji: "☀️",
        description: "Menyerap foton cahaya matahari untuk mengolah karbon dioksida menjadi glukosa manis di sel mesofil daun."
      }
    ],
    description: "Menjelajahi struktur kehidupan dari tingkat terkecil sel mikroskopis, jaringan khusus, organ fungsional, sistem organ, hingga organisme utuh.",
    gradient: "from-teal-950/40 via-blue-950/40 to-slate-950",
    accentColor: "text-teal-400",
    borderColor: "border-teal-500/30",
    badgeColor: "bg-teal-500/10 text-teal-300 border-teal-500/30",
    bgImage: cellImg,
    stages: [
      "Membran Selular",
      "Sitoplasma Cair",
      "Organel Fungsional",
      "Jaringan Spesifik",
      "Sinergi Organ",
      "Sistem Organ Komplet",
      "Organisme Mandiri"
    ]
  },
  interaksi: {
    key: "interaksi",
    title: "Interaksi Makhluk Hidup dengan Lingkungan",
    roles: [
      {
        id: "rhizobium",
        title: "Bakteri Rhizobium Penambat Nitrogen",
        emoji: "🌱",
        description: "Melakukan negosiosis simbiosis mutualisme dengan bintil akar tanaman kacang-kacangan agar tanah menjadi subur."
      },
      {
        id: "kutu_daun",
        title: "Kutu Daun di Jalur Parasit",
        emoji: "🐜",
        description: "Menghisap cairan manis pembuluh floem tanaman sambil waspada dari kejaran kepik predator puncak."
      },
      {
        id: "burung_hantu",
        title: "Burung Hantu Pengendali Alami",
        emoji: "🦉",
        description: "Menyeimbangkan rantai makanan dengan berburu hama tikus sawah di bawah sinar rembulan malam."
      }
    ],
    description: "Menyelami hubungan dinamis di dalam ekosistem meliputi rantai makanan, jaring-jaring makanan, simbiosis mutualisme, komensalisme, dan parasitisme.",
    gradient: "from-green-950/40 via-emerald-950/40 to-slate-950",
    accentColor: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    bgImage: ecosystemImg,
    stages: [
      "Interaksi Abiotik",
      "Produsen Utama",
      "Konsumen Tingkat I",
      "Konsumen Tingkat II",
      "Predator Puncak",
      "Dekomposer Tanah",
      "Keseimbangan Dinamis"
    ]
  },
  pencemaran: {
    key: "pencemaran",
    title: "Pencemaran Lingkungan",
    roles: [
      {
        id: "molekul_air_bersih",
        title: "Molekul Air Sungai Alami",
        emoji: "💧",
        description: "Mengalir di sepanjang sungai yang mulai tercemar limbah industri kimia dan tumpukan mikroplastik rumah tangga."
      },
      {
        id: "bakteri_bioremediasi",
        title: "Bakteri Bioremediasi (Pseudomonas)",
        emoji: "🧫",
        description: "Misi mulia memakan dan menguraikan tumpahan hidrokarbon minyak bumi di area pesisir pantai agar kembali bersih."
      },
      {
        id: "ikan_mujair",
        title: "Ikan Mujair sang Penyintas Tangguh",
        emoji: "🐟",
        description: "Bertahan hidup dari ancaman eutrofikasi ledakan alga hijau dan penurunan drastis kadar oksigen terlarut (DO)."
      }
    ],
    description: "Berjuang memulihkan keseimbangan alam dari polusi udara, air, dan tanah yang diakibatkan oleh aktivitas eksploitatif manusia.",
    gradient: "from-rose-950/40 via-amber-950/40 to-slate-950",
    accentColor: "text-rose-400",
    borderColor: "border-rose-500/30",
    badgeColor: "bg-rose-500/10 text-rose-300 border-rose-500/30",
    bgImage: pollutionImg,
    stages: [
      "Sumber Pencemar",
      "Polusi Udara (Asap)",
      "Pencemaran Air Sungai",
      "Akumulasi Logam Berat",
      "Eutrofikasi Alga",
      "Bioremediasi Alami",
      "Pemulihan Ekosistem"
    ]
  },
  pemanasan: {
    key: "pemanasan",
    title: "Pemanasan Global",
    roles: [
      {
        id: "molekul_metana",
        title: "Molekul Gas Metana (CH4)",
        emoji: "☁️",
        description: "Memerangkap panas matahari 25 kali lebih kuat dari CO2 di lapisan atmosfer bawah dalam efek rumah kaca."
      },
      {
        id: "zooxanthellae",
        title: "Zooxanthellae Karang Laut",
        emoji: "🪸",
        description: "Menghadapi kenaikan suhu air laut ekstrem yang memicu stres selular dan pemutihan terumbu karang masal."
      },
      {
        id: "beruang_madu",
        title: "Beruang Madu Hutan Tropis",
        emoji: "🐻",
        description: "Mengembara mencari sumber makanan yang langka akibat perubahan pola cuaca ekstrem dan deforestasi parah."
      }
    ],
    description: "Menghadapi peningkatan suhu bumi, efek rumah kaca gas karbon, dan perubahan iklim global yang mengancam keanekaragaman hayati.",
    gradient: "from-orange-950/40 via-red-950/40 to-slate-950",
    accentColor: "text-orange-400",
    borderColor: "border-orange-500/30",
    badgeColor: "bg-orange-500/10 text-orange-300 border-orange-500/30",
    bgImage: globalWarmingImg,
    stages: [
      "Emisi Gas Rumah Kaca",
      "Kenaikan Suhu Atmosfer",
      "Pemutihan Karang",
      "Pencairan Es Kutub",
      "Kenaikan Permukaan Laut",
      "Mitigasi Penghijauan",
      "Adaptasi Kehidupan"
    ]
  },
  tumbuhan: {
    key: "tumbuhan",
    title: "Struktur dan Fungsi Tumbuhan",
    roles: [
      {
        id: "air_xilem",
        title: "Molekul Air di Pembuluh Xilem",
        emoji: "💧",
        description: "Melawan tarikan gravitasi bumi naik menembus xilem berkat kombinasi daya isap daun, kapilaritas, dan tekanan akar."
      },
      {
        id: "glukosa_floem",
        title: "Molekul Glukosa di Pembuluh Floem",
        emoji: "🧪",
        description: "Menyebarkan energi nutrisi hasil fotosintesis ke seluruh sel akar, bunga, buah, dan umbi cadangan makanan."
      },
      {
        id: "guard_cell",
        title: "Sel Penjaga (Guard Cell) Stomata",
        emoji: "🍃",
        description: "Melakukan pengaturan turgor sel untuk membuka dan menutup stomata, mengontrol transpirasi air tumbuhan."
      }
    ],
    description: "Mengungkap rahasia struktur organ tumbuhan meliputi akar, batang, daun, bunga, serta jaringan meristem dan pengangkut vaskular.",
    gradient: "from-emerald-950/40 via-lime-950/40 to-slate-950",
    accentColor: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    bgImage: plantImg,
    stages: [
      "Penyerapan Rambut Akar",
      "Transportasi Xilem",
      "Palisade & Fotosintesis",
      "Transpirasi Stomata",
      "Transportasi Floem",
      "Cadangan Makanan Batang",
      "Reproduksi Bunga"
    ]
  },
  pencernaan: {
    key: "pencernaan",
    title: "Sistem Pencernaan Manusia",
    roles: [
      {
        id: "roti_amilum",
        title: "Sepotong Roti Karbohidrat",
        emoji: "🍞",
        description: "Merasakan gempuran mekanik gigi seri dan graham, lalu dipecah enzim amilase saliva menjadi zat disakarida manis."
      },
      {
        id: "lemak_duodenum",
        title: "Butir Lemak Penyintas Lambung",
        emoji: "🧀",
        description: "Selamat melewati badai asam klorida lambung, kini bersiap diemulsikan cairan empedu di usus dua belas jari."
      },
      {
        id: "kapsul_vitamin",
        title: "Kapsul Vitamin B Kompleks",
        emoji: "💊",
        description: "Bertahan dari cairan pencernaan asam hingga diserap utuh melewati mikrovili-mikrovili usus halus ke aliran darah."
      }
    ],
    description: "Mengarungi petualangan di sepanjang saluran pencernaan mekanik dan kimiawi, menyerap zat bergizi, serta memproses sisa metabolisme.",
    gradient: "from-amber-950/40 via-red-950/40 to-slate-950",
    accentColor: "text-amber-400",
    borderColor: "border-amber-500/30",
    badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    bgImage: digestiveImg,
    stages: [
      "Rongga Mulut (Saliva)",
      "Gerak Peristaltik Esofagus",
      "Asam Klorida Lambung",
      "Emulsi Empedu Duodenum",
      "Penyerapan Vili Usus Halus",
      "Penyerapan Air Usus Besar",
      "Eliminasi Sisa Anus"
    ]
  },
  darah: {
    key: "darah",
    title: "Sistem Peredaran Darah Manusia",
    roles: [
      {
        id: "eritrosit_o2",
        title: "Sel Darah Merah (Eritrosit)",
        emoji: "🔴",
        description: "Misi mengikat hemoglobin dengan molekul oksigen di paru-paru untuk diedarkan ke sel-sel otak yang aktif bekerja."
      },
      {
        id: "trombosit_luka",
        title: "Keping Darah (Trombosit) Pembeku",
        emoji: "🩹",
        description: "Membentuk sumbatan pertama di jaringan kulit yang robek, mensekresikan trombokinase untuk mengaktifkan benang fibrin."
      },
      {
        id: "plasma_nutrisi",
        title: "Plasma Darah Pembawa Hormon",
        emoji: "🩸",
        description: "Mengalir di sepanjang pembuluh vena mengantarkan glukosa, protein, garam mineral, dan sisa urea ke filter penyaring."
      }
    ],
    description: "Mengarungi sirkulasi darah ganda lewat arteri elastis, vena katup, dan kapiler halus, dipompa oleh denyut jantung empat bilik.",
    gradient: "from-red-950/40 via-rose-950/40 to-slate-950",
    accentColor: "text-red-400",
    borderColor: "border-red-500/30",
    badgeColor: "bg-red-500/10 text-red-300 border-red-500/30",
    bgImage: circulatoryImg,
    stages: [
      "Denyut Serambi Kanan",
      "Bilik Kanan & Arteri Pulmonalis",
      "Kapiler Alveolus Paru",
      "Vena Pulmonalis & Serambi Kiri",
      "Aorta Bilik Kiri Jantung",
      "Pembuluh Arteri Sistemik",
      "Katup Pembuluh Vena"
    ]
  },
  pernapasan: {
    key: "pernapasan",
    title: "Sistem Pernapasan Manusia",
    roles: [
      {
        id: "oksigen_difusi",
        title: "Molekul Oksigen (O2) Udara",
        emoji: "💨",
        description: "Terhirup bebas masuk ke bronkiolus, lalu menembus membran alveolus tipis melalui proses difusi konsentrasi."
      },
      {
        id: "silia_hidung",
        title: "Silia Sel Penyaring Hidung",
        emoji: "👃",
        description: "Melakukan gerakan menyapu berkala untuk menjebak debu kasar, asap kotor, dan kuman yang terhirup masuk."
      },
      {
        id: "karbondioksida_keluar",
        title: "Molekul Karbondioksida (CO2)",
        emoji: "🌫️",
        description: "Dilepaskan dari sel metabolisme tubuh, mengalir dalam plasma darah untuk diembuskan keluar lewat paru-paru."
      }
    ],
    description: "Memahami pertukaran udara pernapasan eksternal dan internal, kapasitas paru-paru, serta gangguan sistem respirasi.",
    gradient: "from-cyan-950/40 via-blue-950/40 to-slate-950",
    accentColor: "text-cyan-400",
    borderColor: "border-cyan-500/30",
    badgeColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
    bgImage: respiratoryImg,
    stages: [
      "Rongga Hidung (Mukus)",
      "Saluran Faring & Laring",
      "Cincin Tulang Rawan Trakea",
      "Percabangan Bronkus",
      "Bronkiolus Paru-paru",
      "Difusi Alveolus Gas",
      "Eksalasi Diafragma"
    ]
  },
  ekskresi: {
    key: "ekskresi",
    title: "Sistem Ekskresi Manusia",
    roles: [
      {
        id: "filtrat_ginjal",
        title: "Molekul Air Filtrat Glomerulus",
        emoji: "💧",
        description: "Lolos dari penyaringan tekanan glomerulus ginjal, mengalir melalui lengkung henle untuk reabsorpsi air kembali."
      },
      {
        id: "garam_keringat",
        title: "Ion Garam Kelenjar Keringat",
        emoji: "☀️",
        description: "Dikeluarkan dari kelenjar sudorifera kulit guna membuang kelebihan garam mineral serta mendinginkan suhu tubuh."
      },
      {
        id: "bilirubin_warna",
        title: "Pigmen Bilirubin Cairan Empedu",
        emoji: "🧪",
        description: "Zat sisa hasil pemecahan sel darah merah tua di hati yang dikirim ke usus untuk mewarnai feses dan urin."
      }
    ],
    description: "Menjaga homeostasis internal tubuh dengan membuang limbah nitrogen beracun sisa metabolisme protein dan cairan tubuh.",
    gradient: "from-yellow-950/40 via-amber-950/40 to-slate-950",
    accentColor: "text-yellow-400",
    borderColor: "border-yellow-500/30",
    badgeColor: "bg-yellow-500/10 text-yellow-300 border-yellow-500/30",
    bgImage: excretoryImg,
    stages: [
      "Tekanan Glomerulus Ginjal",
      "Reabsorpsi Tubulus Kontortus",
      "Augmentasi Nefron Ginjal",
      "Saluran Ureter & Kandung Kemih",
      "Kelenjar Keringat Kulit",
      "Detoksifikasi Sel Hati",
      "Ekskresi Urea Tubuh"
    ]
  },
  reproduksi: {
    key: "reproduksi",
    title: "Sistem Reproduksi pada Manusia",
    roles: [
      {
        id: "sperma_pejuang",
        title: "Sel Sperma Pejuang Cepat",
        emoji: "⚡",
        description: "Misi berenang memecah rintangan asam di vagina, memanjat leher rahim menuju tuba falopi demi mencapai sel telur."
      },
      {
        id: "progesteron_rahim",
        title: "Hormon Progesteron Pemelihara",
        emoji: "🤰",
        description: "Misi memicu penebalan pembuluh darah di dinding rahim (endometrium) untuk persiapan penempelan calon janin."
      },
      {
        id: "sel_zigot",
        title: "Sel Zigot hasil Fertilisasi",
        emoji: "🥚",
        description: "Membelah secara mitosis berulang (morula, blastula) dalam perjalanan menggelinding menunju rahim ibu."
      }
    ],
    description: "Mengetahui organ reproduksi pria dan wanita, pembelahan sel meiosis, menstruasi, fertilisasi, hingga perkembangan embrio.",
    gradient: "from-fuchsia-950/40 via-purple-950/40 to-slate-950",
    accentColor: "text-fuchsia-400",
    borderColor: "border-fuchsia-500/30",
    badgeColor: "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30",
    bgImage: reproductiveImg,
    stages: [
      "Pembelahan Meiosis Gamet",
      "Pelepasan Ovulasi Sel Telur",
      "Perjalanan Tuba Falopi",
      "Fertilisasi Penembusan Membran",
      "Pembelahan Sel Pembentuk Blastosista",
      "Penempelan Dinding Rahim",
      "Perkembangan Embrio Plasenta"
    ]
  },
  perkembangbiakan: {
    key: "perkembangbiakan",
    title: "Sistem Perkembangbiakan pada Tumbuhan dan Hewan",
    roles: [
      {
        id: "serbuk_sari",
        title: "Butir Serbuk Sari Angin",
        emoji: "🌾",
        description: "Terbang ditiup angin kencang mencari putik bunga kelapa yang sesuai demi melakukan pembuahan ganda."
      },
      {
        id: "tunas_adventif",
        title: "Tunas Adventif Daun Cocor Bebek",
        emoji: "🍃",
        description: "Menumbuhkan akar adventif baru secara vegetatif alami di lekukan tepi daun yang lembap tanpa kawin."
      },
      {
        id: "planaria_fragmen",
        title: "Planaria Penyintas Fragmentasi",
        emoji: "🐛",
        description: "Meregenerasi potongan ekor atau kepala menjadi cacing planaria baru berkat sel punca pluripotensi."
      }
    ],
    description: "Mengamati siklus hidup dan reproduksi vegetatif/generatif angiospermae/gymnospermae serta metode reproduksi hewan.",
    gradient: "from-emerald-950/40 via-green-950/40 to-slate-950",
    accentColor: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    bgImage: reproductionMethodsImg,
    stages: [
      "Metode Penyerbukan Bunga",
      "Pembuahan Ganda Angiospermae",
      "Penyebaran Biji Tanaman",
      "Vegetatif Buatan (Cangkok)",
      "Reproduksi Seksual Hewan",
      "Partenogenesis Serangga",
      "Fragmentasi & Regenerasi"
    ]
  },
  pewarisan: {
    key: "pewarisan",
    title: "Pewarisan Sifat pada Makhluk Hidup",
    roles: [
      {
        id: "gen_dominan",
        title: "Gen Dominan Karakter Tinggi (T)",
        emoji: "🧬",
        description: "Mengekspresikan karakter fisik dominan tinggi di persilangan tanaman, mengalahkan alel resesif kerdil."
      },
      {
        id: "kromosom_x_pautan",
        title: "Kromosom X Pembawa Pautan Sifat",
        emoji: "🧬",
        description: "Menentukan jenis kelamin betina sekaligus membawa gen pembawa sifat buta warna atau hemofilia."
      },
      {
        id: "alel_resesif",
        title: "Alel Resesif Penentu Karakter",
        emoji: "🧬",
        description: "Berada di kondisi heterozigot tak terlihat, bersiap muncul kembali di generasi berikutnya dalam persilangan sesama."
      }
    ],
    description: "Mempelajari molekul pembawa sifat (DNA dan RNA), hukum pewarisan Mendel I dan II, serta penyakit menurun terpaut kromosom.",
    gradient: "from-indigo-950/40 via-purple-950/40 to-slate-950",
    accentColor: "text-indigo-400",
    borderColor: "border-indigo-500/30",
    badgeColor: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
    bgImage: geneticsDnaImg,
    stages: [
      "Struktur Heliks DNA & Gen",
      "Pembentukan Gamet Haploid",
      "Hukum Mendel I Segregasi",
      "Hukum Mendel II Asortasi",
      "Persilangan Monohibrid Dominan",
      "Persilangan Dihibrid Mandiri",
      "Penyakit Menurun Kromosom"
    ]
  },
  bioteknologi: {
    key: "bioteknologi",
    title: "Bioteknologi",
    roles: [
      {
        id: "lactobacillus_yogurt",
        title: "Bakteri Lactobacillus bulgaricus",
        emoji: "🥛",
        description: "Mengubah laktosa susu menjadi asam laktat bergizi yang mengendapkan protein susu menjadi yogurt lezat."
      },
      {
        id: "plasmid_insulin",
        title: "Plasmid Rekombinan Insulin",
        emoji: "💉",
        description: "Disisipkan gen pembuat hormon insulin manusia, bersiap dimasukkan ke sel bakteri E. coli agar berlipat ganda."
      },
      {
        id: "ragi_saccharomyces",
        title: "Ragi Saccharomyces cerevisiae",
        emoji: "🍞",
        description: "Memecah karbohidrat tepung terigu dalam respirasi anaerob, melepas gas CO2 yang mengembangkan adonan roti."
      }
    ],
    description: "Membandingkan prinsip bioteknologi konvensional (fermentasi) dengan teknologi mutakhir modern (rekayasa genetika, kloning, kultur jaringan).",
    gradient: "from-violet-950/40 via-fuchsia-950/40 to-slate-950",
    accentColor: "text-violet-400",
    borderColor: "border-violet-500/30",
    badgeColor: "bg-violet-500/10 text-violet-300 border-violet-500/30",
    bgImage: biotechImg,
    stages: [
      "Sterilisasi Media",
      "Fermentasi Ragi Roti",
      "Enzimatis Yogurt/Keju",
      "Bioteknologi Pangan Tempe",
      "Teknik Kloning Domba",
      "Plasmid Rekombinan Bakteri",
      "Kultur Jaringan Tumbuhan"
    ]
  },
  partikel: {
    key: "partikel",
    title: "Partikel Penyusun Benda dan Makhluk Hidup (khusus biomolekul/sel)",
    roles: [
      {
        id: "atom_hidrogen_air",
        title: "Atom Hidrogen Kovalen Air",
        emoji: "⚛️",
        description: "Melakukan sharing elektron dengan oksigen membentuk ikatan kovalen polar stabil penyusun air tubuh."
      },
      {
        id: "fosfolipid_membran",
        title: "Molekul Fosfolipid Bilayer",
        emoji: "🧼",
        description: "Bahu membahu membentuk membran sel dengan ekor hidrofobik menghadap dalam dan kepala hidrofilik di luar."
      },
      {
        id: "ion_kalsium_otot",
        title: "Ion Kalsium (Ca2+) Sinyal",
        emoji: "⚡",
        description: "Meloncat keluar dari retikulum sarkoplasma untuk memicu ikatan protein aktin-miosin berkontraksi kuat."
      }
    ],
    description: "Menelaah komponen partikel penyusun materi biotik dan abiotik: atom, molekul unsur/senyawa, kation-anion, serta makromolekul seluler.",
    gradient: "from-slate-950/40 via-zinc-950/40 to-slate-950",
    accentColor: "text-zinc-400",
    borderColor: "border-zinc-500/30",
    badgeColor: "bg-zinc-500/10 text-zinc-300 border-zinc-500/30",
    bgImage: atomsMoleculesImg,
    stages: [
      "Struktur Atom Inti & Elektron",
      "Molekul Unsur Oksigen",
      "Molekul Senyawa Air",
      "Ion Na+ & Cl- Elektrolit",
      "Karbohidrat Monosakarida",
      "Rantai Polipeptida Protein",
      "Lipid Bilayer Fosfat"
    ]
  },
  tanah: {
    key: "tanah",
    title: "Tanah dan Keberlangsungan Kehidupan (ekologi)",
    roles: [
      {
        id: "cacing_tanah",
        title: "Cacing Tanah (Lumbricus)",
        emoji: "🪱",
        description: "Menggali terowongan aerasi tanah untuk sirkulasi oksigen akar, memakan seresah daun menjadi pupuk vermikompos."
      },
      {
        id: "bakteri_nitrosomonas",
        title: "Bakteri Nitrifikasi (Nitrosomonas)",
        emoji: "🍂",
        description: "Mengubah gas amonia beracun sisa urine/hewan mati menjadi ion nitrit, bagian dari siklus nitrogen hara tanah."
      },
      {
        id: "partikel_liat",
        title: "Partikel Liat Koloid Tanah",
        emoji: "🧱",
        description: "Memanfaatkan muatan negatif di permukaannya untuk mengikat kation hara subur (Mg2+, K+) dari pencucian air hujan."
      }
    ],
    description: "Menyingkap keajaiban ekosistem tanah meliputi struktur horizon tanah, peran krusial dekomposer, kesuburan kimiawi, dan siklus biogeokimia.",
    gradient: "from-amber-950/40 via-orange-950/40 to-slate-950",
    accentColor: "text-amber-400",
    borderColor: "border-amber-500/30",
    badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    bgImage: soilEcologyImg,
    stages: [
      "Horizon A (Humus Subur)",
      "Horizon B (Pelindian Garam)",
      "Aktivitas Aerasi Cacing",
      "Siklus Nitrogen Nitrifikasi",
      "Pelapukan Batuan Horizon C",
      "Kemurnian Air Tanah Filter",
      "Konservasi Organik Tanah"
    ]
  }
};
