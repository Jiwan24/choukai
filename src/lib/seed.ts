import type { Materi } from "./types";

// Data awal. Bab 7 diisi lengkap sesuai naskah di brief.
// Bab 3 dan Bab 5 dibuat sebagai draft (draft: true) karena PDF
// Kamishibai sumbernya tidak tersedia — isi lewat API admin nanti.

const now = new Date().toISOString();

export const seedMateri: Materi[] = [
  {
    id: "bab3-watashi-no-ichinichi",
    bab: 3,
    judul: "わたしの いちにち",
    deskripsi: "けさから よるまでの いちにちの せいかつを ききます。",
    konteks:
      "さとうさん の いちにち を ききます。あさ おきて、がっこうへ いって、ばん ごはん を たべて、ねます。",
    coverUrl:
      "https://images.pexels.com/photos/32005277/pexels-photo-32005277.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    audioUrl: null,
    draft: true,
    questions: [],
    naskah: [],
    penjelasan: "",
    bunpou: [],
    kotoba: [],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "bab5-natsuyasumi",
    bab: 5,
    judul: "なつやすみ",
    deskripsi: "かぞくと うみへ いった なつやすみの おはなしを ききます。",
    konteks:
      "なつやすみに かぞくと うみへ いきました。じゅんび から かえって くる までの おはなしです。",
    coverUrl:
      "https://images.pexels.com/photos/1480490/pexels-photo-1480490.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    audioUrl: null,
    draft: true,
    questions: [],
    naskah: [],
    penjelasan: "",
    bunpou: [],
    kotoba: [],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "bab7-tanjoubi",
    bab: 7,
    judul: "たんじょうび",
    deskripsi: "マイケルさんの たんじょうびと プレゼントに ついての かいわです。",
    konteks:
      "マイケルさんの たんじょうびは いつですか。きょねんの たんじょうびに なにを もらいましたか。だれに もらいましたか。",
    coverUrl:
      "https://images.pexels.com/photos/37604267/pexels-photo-37604267.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    audioUrl: null,
    draft: false,
    questions: [
      {
        id: "q1",
        teks: "マイケルさんの たんじょうびは いつですか。",
        options: [
          { label: "A", teks: "9がつ 9にち" },
          { label: "B", teks: "9がつ 10にち" },
          { label: "C", teks: "8がつ 9にち" },
          { label: "D", teks: "10がつ 9にち" },
        ],
        kunci: "A",
        jawaban: "9がつ 9にちです。",
        jawabanId: "Ulang tahun Michael adalah 9 September.",
      },
      {
        id: "q2",
        teks: "きょねんの たんじょうびに なにを もらいましたか。",
        options: [
          { label: "A", teks: "かばんを もらいました。" },
          { label: "B", teks: "とけいを もらいました。" },
          { label: "C", teks: "ほんを もらいました。" },
          { label: "D", teks: "かさを もらいました。" },
        ],
        kunci: "B",
        jawaban: "とけいを もらいました。",
        jawabanId: "Dia menerima jam tangan.",
      },
      {
        id: "q3",
        teks: "だれに もらいましたか。",
        options: [
          { label: "A", teks: "ははに もらいました。" },
          { label: "B", teks: "ともだちに もらいました。" },
          { label: "C", teks: "ちちに もらいました。" },
          { label: "D", teks: "せんせいに もらいました。" },
        ],
        kunci: "C",
        jawaban: "ちちに もらいました。",
        jawabanId: "Dia menerimanya dari ayahnya.",
      },
    ],
    naskah: [
      {
        pembicara: "質問者",
        jp: "マイケルさんの誕生日はいつですか。",
        yomi: "マイケルさんの たんじょうびは いつですか。",
        id: "Kapan ulang tahunmu, Michael?",
      },
      {
        pembicara: "マイケル",
        jp: "私の誕生日は9月9日です。",
        yomi: "わたしの たんじょうびは くがつ ここのかです。",
        id: "Ulang tahun saya adalah 9 September.",
      },
      {
        pembicara: "質問者",
        jp: "去年の誕生日に何をもらいましたか。",
        yomi: "きょねんの たんじょうびに なにを もらいましたか。",
        id: "Tahun lalu kamu menerima apa di hari ulang tahunmu?",
      },
      {
        pembicara: "マイケル",
        jp: "時計をもらいました。",
        yomi: "とけいを もらいました。",
        id: "Saya menerima jam tangan.",
      },
      {
        pembicara: "質問者",
        jp: "誰にもらいましたか。",
        yomi: "だれに もらいましたか。",
        id: "Dari siapa kamu menerimanya?",
      },
      {
        pembicara: "マイケル",
        jp: "父にもらいました。",
        yomi: "ちちに もらいました。",
        id: "Saya menerimanya dari ayah.",
      },
      {
        pembicara: "質問者",
        jp: "それはよかったですね。",
        yomi: "それは よかったですね。",
        id: "Wah, itu bagus sekali ya.",
      },
    ],
    penjelasan:
      "Percakapan ini adalah tanya jawab sederhana tentang ulang tahun. Seorang penanya menanyakan kepada Michael kapan ulang tahunnya, apa yang ia terima tahun lalu, dan dari siapa. Michael menjawab bahwa ulang tahunnya 9 September, tahun lalu ia menerima jam tangan dari ayahnya. Penanya merespons dengan menyampaikan rasa senang (それはよかったですね).",
    bunpou: [
      {
        pola: "〜は いつですか",
        penjelasan:
          "Pola untuk menanyakan waktu (kapan) sesuatu terjadi. Partikel は menandai topik, dan いつ (kapan) adalah kata tanya waktu.",
        contoh: "マイケルさんの誕生日はいつですか。",
        contohId: "Kapan ulang tahun Michael?",
      },
      {
        pola: "〜を もらいました",
        penjelasan:
          "もらう artinya menerima. Partikel を menandai benda yang diterima, dan partikel に menandai orang pemberi.",
        contoh: "時計をもらいました。／ 父にもらいました。",
        contohId: "Saya menerima jam tangan. / Saya menerimanya dari ayah.",
      },
      {
        pola: "〜に もらいました",
        penjelasan:
          "Partikel に setelah kata orang menunjukkan sumber/pemberi saat menerima sesuatu.",
        contoh: "父にもらいました。",
        contohId: "Saya menerimanya dari ayah.",
      },
    ],
    kotoba: [
      { jp: "誕生日", baca: "たんじょうび", arti: "Ulang tahun", contoh: "たんじょうびは いつですか。" },
      { jp: "去年", baca: "きょねん", arti: "Tahun lalu", contoh: "きょねんの たんじょうびに。" },
      { jp: "時計", baca: "とけい", arti: "Jam tangan", contoh: "とけいを もらいました。" },
      { jp: "父", baca: "ちち", arti: "Ayah (milik pembicara)", contoh: "ちちに もらいました。" },
      { jp: "もらう", baca: "もらう", arti: "Menerima", contoh: "なにを もらいましたか。" },
    ],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "bab7-vietnam-omiyage",
    bab: 7,
    judul: "ベトナムの おみやげ",
    deskripsi: "ともだちに ベトナムの おみやげを あげる かいわです。",
    konteks:
      "ともだちが ベトナムから かえって、キムさんに おみやげを あげます。それは コーヒー です。",
    coverUrl:
      "https://images.pexels.com/photos/37604267/pexels-photo-37604267.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    audioUrl: null,
    draft: false,
    questions: [
      {
        id: "q1",
        teks: "キムさんは なにを もらいましたか。",
        options: [
          { label: "A", teks: "おちゃを もらいました。" },
          { label: "B", teks: "コーヒーを もらいました。" },
          { label: "C", teks: "ケーキを もらいました。" },
          { label: "D", teks: "ジュースを もらいました。" },
        ],
        kunci: "B",
        jawaban: "ベトナムの コーヒーを もらいました。",
        jawabanId: "Kim menerima kopi dari Vietnam.",
      },
      {
        id: "q2",
        teks: "だれに おみやげを もらいましたか。",
        options: [
          { label: "A", teks: "ともだちに もらいました。" },
          { label: "B", teks: "せんせいに もらいました。" },
          { label: "C", teks: "かぞくに もらいました。" },
          { label: "D", teks: "弟に もらいました。" },
        ],
        kunci: "A",
        jawaban: "ともだちに もらいました。",
        jawabanId:
          "Kim menerimanya dari temannya (pemberi oleh-oleh; namanya tidak disebutkan dalam naskah).",
      },
      {
        id: "q3",
        teks: "キムさんは コーヒーが すきですか。",
        options: [
          { label: "A", teks: "いいえ、きらいです。" },
          { label: "B", teks: "はい、すきです。" },
          { label: "C", teks: "わかりません。" },
          { label: "D", teks: "コーヒーは のみません。" },
        ],
        kunci: "B",
        jawaban: "はい、大好きです。",
        jawabanId: "Ya, Kim sangat menyukai kopi.",
      },
    ],
    naskah: [
      {
        pembicara: "友人",
        jp: "キムさん、これはベトナムのお土産です。どうぞ。",
        yomi: "キムさん、これは ベトナムの おみやげです。どうぞ。",
        id: "Kim, ini oleh-oleh dari Vietnam. Silakan.",
      },
      {
        pembicara: "キム",
        jp: "うわあ、ありがとうございます。何ですか。",
        yomi: "うわあ、ありがとうございます。なんですか。",
        id: "Wah, terima kasih. Ini apa?",
      },
      {
        pembicara: "友人",
        jp: "ベトナムのコーヒーです。",
        yomi: "ベトナムの コーヒーです。",
        id: "Ini kopi dari Vietnam.",
      },
      {
        pembicara: "友人",
        jp: "キムさんはコーヒーが好きですか。",
        yomi: "キムさんは コーヒーが すきですか。",
        id: "Kim, apakah kamu suka kopi?",
      },
      {
        pembicara: "キム",
        jp: "ええ、大好きです。どうもありがとうございます。",
        yomi: "ええ、だいすきです。どうも ありがとうございます。",
        id: "Ya, saya sangat suka. Terima kasih banyak.",
      },
      {
        pembicara: "友人",
        jp: "どういたしまして。",
        yomi: "どういたしまして。",
        id: "Dengan senang hati (sama-sama).",
      },
    ],
    penjelasan:
      "Percakapan ini terjadi saat seorang teman memberikan oleh-oleh dari Vietnam kepada Kim. Isinya kopi Vietnam. Kim berterima kasih dan bertanya apa isinya. Sang teman menjelaskan bahwa itu kopi Vietnam dan menanyakan apakah Kim suka kopi. Kim menjawab sangat menyukainya dan berterima kasih lagi, lalu sang teman merespons dengan どういたしまして. Nama pemberi oleh-oleh tidak disebutkan dalam naskah.",
    bunpou: [
      {
        pola: "これは 〜です",
        penjelasan:
          "Pola dasar untuk menunjukkan dan menyebutkan sesuatu: 'ini adalah …'.",
        contoh: "これはベトナムのお土産です。",
        contohId: "Ini adalah oleh-oleh dari Vietnam.",
      },
      {
        pola: "〜が 好きです",
        penjelasan:
          "Untuk menyatakan kesukaan, benda yang disukai ditandai partikel が (bukan を). Bentuk tanyanya: 〜が好きですか。",
        contoh: "キムさんはコーヒーが好きですか。",
        contohId: "Kim, apakah kamu suka kopi?",
      },
      {
        pola: "大好きです",
        penjelasan:
          "大好き (だいすき) berarti 'sangat suka' — bentuk kuat dari 好きです。",
        contoh: "ええ、大好きです。",
        contohId: "Ya, saya sangat suka.",
      },
      {
        pola: "どういたしまして",
        penjelasan:
          "Ungkapan respons terhadap ucapan terima kasih, artinya 'dengan senang hati / sama-sama'.",
        contoh: "どういたしまして。",
        contohId: "Dengan senang hati.",
      },
    ],
    kotoba: [
      { jp: "お土産", baca: "おみやげ", arti: "Oleh-oleh", contoh: "これは おみやげです。" },
      { jp: "ベトナム", baca: "ベトナム", arti: "Vietnam", contoh: "ベトナムの コーヒー。" },
      { jp: "コーヒー", baca: "コーヒー", arti: "Kopi", contoh: "コーヒーが すきですか。" },
      { jp: "好き", baca: "すき", arti: "Suka", contoh: "コーヒーが すきです。" },
      { jp: "大好き", baca: "だいすき", arti: "Sangat suka", contoh: "大好きです。" },
      { jp: "どうぞ", baca: "どうぞ", arti: "Silakan (saat memberi sesuatu)", contoh: "どうぞ。" },
      { jp: "どういたしまして", baca: "どういたしまして", arti: "Dengan senang hati / sama-sama" },
    ],
    createdAt: now,
    updatedAt: now,
  },
];
