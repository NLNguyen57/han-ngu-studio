const { getUserSettings } = require('./db');

const TOPIC_META = {
  daily: {
    label: 'Đời sống hằng ngày',
    titleZh: '充实而有意义的一天',
    titleVi: 'Một ngày trọn vẹn và ý nghĩa',
    intro: {
      zh: '在我们的日常生活中，保持积极的心态与良好的习惯非常重要。每天早上醒来，我都喜欢给自己定一个清晰的小目标，然后一步一步去完成。',
      pinyin: 'Zài wǒmen de rìcháng shēnghuó zhōng, bǎochí jījí de xīntài yǔ liánghǎo de xíguàn fēicháng zhòngyào. Měitiān zǎoshang xǐnglái, wǒ dōu xǐhuan gěi zìjǐ dìng yí gè qīngxī de xiǎo mùbiāo, ránhòu yí bù yí bù qù wánchéng.',
      vi: 'Trong cuộc sống hằng ngày, việc giữ tinh thần tích cực và thói quen tốt vô cùng quan trọng. Mỗi sáng thức dậy, tôi đều thích đặt cho mình một mục tiêu nhỏ rõ ràng rồi từng bước hoàn thành.',
    },
    outro: {
      zh: '到了晚上，回顾今天学到的新知识，我常常觉得很有成就感。只要每天进步一点点，生活就会变得越来越美好。',
      pinyin: 'Dào le wǎnshang, huígù jīntiān xuédào de xīn zhīshi, wǒ chángcháng juéde hěn yǒu chéngjiùgǎn. Zhǐyào měitiān jìnbù yìdiǎndiǎn, shēnghuó jiù huì biàn de yuèláiyuè měihǎo.',
      vi: 'Đến buổi tối, nhìn lại những kiến thức mới học được hôm nay, tôi thường cảm thấy rất có thành tựu. Chỉ cần mỗi ngày tiến bộ một chút, cuộc sống sẽ trở nên ngày càng tốt đẹp hơn.',
    },
  },
  study_work: {
    label: 'Học tập & Công việc',
    titleZh: '高效学习汉语的心得体会',
    titleVi: 'Kinh nghiệm học tiếng Hán hiệu quả',
    intro: {
      zh: '很多朋友常常问我怎样才能学好汉语。其实，除了多看教材和认真记笔记之外，更重要的是把刚学过的生词和语法放进真实的语境里反复练习。',
      pinyin: 'Hěn duō péngyou chángcháng wèn wǒ zěnyàng cái néng xuéhǎo Hànyǔ. Qíshí, chúle duō kàn jiàocái hé rènzhēn jì bǐjì zhīwài, gèng zhòngyào de shì bǎ gāng xuéguò de shēngcí hé yǔfǎ fàngjìn zhēnshí de yǔjìng lǐ fǎnfù liànxí.',
      vi: 'Nhiều bạn thường hỏi tôi làm thế nào để học giỏi tiếng Hán. Kỳ thực, ngoài việc xem giáo trình nhiều và ghi chép cẩn thận, điều quan trọng hơn là đưa từ vựng và ngữ pháp vừa học vào ngữ cảnh thực tế để luyện tập lặp đi lặp lại.',
    },
    outro: {
      zh: '正如人们常说的那样，语言学习没有捷径，唯有把听、说、读、写结合起来并坚持下去，才能真正掌握地道而流畅的表达能力。',
      pinyin: 'Zhèngrú rénmen cháng shuō de nàyàng, yǔyán xuéxí méiyǒu jiéjìng, wéiyǒu bǎ tīng, shuō, dú, xiě jiéhé qǐlái bìng jiānchí xiàqù, cái néng zhēnzhèng zhǎngwò dìdào ér liúchàng de biǎodá nénglì.',
      vi: 'Đúng như mọi người thường nói, học ngoại ngữ không có đường tắt, chỉ có kết hợp cả nghe, nói, đọc, viết và kiên trì theo đuổi mới có thể làm chủ khả năng diễn đạt chuẩn xác và lưu loát.',
    },
  },
  travel_food: {
    label: 'Du lịch & Ẩm thực',
    titleZh: '难忘的中国旅行与美食体验',
    titleVi: 'Trải nghiệm du lịch và ẩm thực Trung Quốc đáng nhớ',
    intro: {
      zh: '去不同的城市旅游，不仅可以欣赏美丽的风景，还能品尝地道美食，感受当地人民的热情。每次出发前，我都会提前做好计划并查好路线。',
      pinyin: 'Qù bùtóng de chéngshì lǚyóu, bùjǐn kěyǐ xīnshǎng měilì de fēngjǐng, hái néng pǐncháng dìdào měishí, gǎnshòu dāngdì rénmín de rèqíng. Měi cì chūfā qián, wǒ dōu huì tíqián zuòhǎo jìhuà bìng cháhǎo lùxiàn.',
      vi: 'Đi du lịch ở những thành phố khác nhau không chỉ được ngắm phong cảnh đẹp mà còn có thể thưởng thức ẩm thực chuẩn vị và cảm nhận sự nhiệt tình của người dân địa phương. Trước mỗi chuyến đi, tôi đều lên kế hoạch trước và tra sẵn lộ trình.',
    },
    outro: {
      zh: '旅行虽然有时会让人觉得有点儿累，但一路上的所见所闻与美好记忆，总是给我留下十分深刻的印象。',
      pinyin: 'Lǚxíng suīrán yǒushí huì ràng rén juéde yǒudiǎnr lèi, dàn yílù shàng de suǒjiàn suǒwén yǔ měihǎo jìyì, zǒngshì gěi wǒ liúxià shífēn shēnkè de yìnxiàng.',
      vi: 'Du lịch tuy đôi khi khiến người ta thấy hơi mệt, nhưng những điều mắt thấy tai nghe cùng ký ức đẹp suốt chặng đường luôn để lại cho tôi ấn tượng vô cùng sâu sắc.',
    },
  },
  culture: {
    label: 'Văn hóa & Công nghệ',
    titleZh: '传统与现代交融的新时代',
    titleVi: 'Thời đại mới giao thoa giữa truyền thống và hiện đại',
    intro: {
      zh: '随着现代科技和互联网的快速发展，人们获取文化知识和新闻资讯的方式变得越来越丰富。无论是古老的传统节日，还是当代科技创新，都在不断吸引着年轻人的目光。',
      pinyin: 'Suízhe xiàndài kējì hé hùliánwǎng de kuàisù fāzhǎn, rénmen huòqǔ wénhuà zhīshi hé xīnwén zīxùn de fāngshì biàn de yuèláiyuè fēngfù. Wúlùn shì gǔlǎo de chuántǒng jiérì, háishi dāngdài kējì chuàngxīn, dōu zài búduàn xīyǐn zhe niánqīngrén de mùguāng.',
      vi: 'Cùng với sự phát triển nhanh chóng của công nghệ hiện đại và Internet, cách con người tiếp nhận kiến thức văn hóa và tin tức ngày càng phong phú. Dù là ngày lễ truyền thống lâu đời hay đổi mới công nghệ đương đại đều không ngừng thu hút sự chú ý của giới trẻ.',
    },
    outro: {
      zh: '如果我们能站在更广阔的视角去观察世界、理解不同文化之间的差异，就会发现交流与学习原来如此精彩。',
      pinyin: 'Rúguǒ wǒmen néng zhàn zài gèng guǎngkuò de shìjiǎo qù guānchá shìjiè, lǐjiě bùtóng wénhuà zhījiān de chāyì, jiù huì fāxiàn jiāoliú yǔ xuéxí yuánlái rúcǐ jīngcǎi.',
      vi: 'Nếu chúng ta có thể đứng ở góc nhìn rộng mở hơn để quan sát thế giới và thấu hiểu sự khác biệt giữa các nền văn hóa, ta sẽ nhận ra việc giao lưu và học hỏi thú vị đến nhường nào.',
    },
  },
};

const BRIDGES = [
  { zh: '在这样的日子里，', pinyin: 'Zài zhèyàng de rìzi lǐ, ', vi: 'Trong những ngày như thế, ' },
  { zh: '与此同时，', pinyin: 'Yǔcǐ tóngshí, ', vi: 'Đồng thời, ' },
  { zh: '不仅如此，我常常会想：', pinyin: 'Bùjǐn rúcǐ, wǒ chángcháng huì xiǎng: ', vi: 'Không chỉ vậy, tôi thường nghĩ rằng: ' },
  { zh: '让我印象很深的是，', pinyin: 'Ràng wǒ yìnxiàng hěn shēn de shì, ', vi: 'Điều khiến tôi ấn tượng sâu sắc là, ' },
  { zh: '通过仔细体会，你会发现：', pinyin: 'Tōngguò zǐxì tǐhuì, nǐ huì fāxiàn: ', vi: 'Thông qua cảm nhận kỹ lưỡng, bạn sẽ phát hiện ra: ' },
];

function buildComprehensionQuestions(usedVocab, usedGrammar, topicMeta) {
  const qs = [];
  if (usedVocab.length > 0) {
    const target = usedVocab[0];
    const distractors = usedVocab.slice(1, 4).map((v) => v.meaning_vi);
    while (distractors.length < 3) {
      const fb = ['bệnh viện lớn', 'máy bay tốc độ cao', 'bữa tối cuối tuần', 'kỳ nghỉ mùa đông'][distractors.length] || 'thời gian rảnh';
      if (fb !== target.meaning_vi && !distractors.includes(fb)) distractors.push(fb);
    }
    const opts = [target.meaning_vi, ...distractors].sort(() => Math.random() - 0.5);
    qs.push({
      id: 'rq-1',
      question: `Trong bài đọc trên, từ "${target.hanzi}" (${target.pinyin}) mang nghĩa tiếng Việt là gì?`,
      options: opts,
      answer: target.meaning_vi,
    });
  }

  if (usedVocab.length > 1) {
    const target2 = usedVocab[Math.min(2, usedVocab.length - 1)];
    const ex = target2.example_zh || `我在文章中学到了“${target2.hanzi}”这个词。`;
    qs.push({
      id: 'rq-2',
      question: `Từ nào phù hợp nhất với nghĩa "${target2.meaning_vi}" xuất hiện trong bài?`,
      options: [target2.hanzi, ...usedVocab.filter((v) => v.hanzi !== target2.hanzi).slice(0, 3).map((v) => v.hanzi)].sort(() => Math.random() - 0.5),
      answer: target2.hanzi,
      ref: ex,
    });
  }

  qs.push({
    id: 'rq-3',
    question: `Chủ đề chính của bài đọc "${topicMeta.titleZh}" là gì?`,
    options: [
      topicMeta.label,
      'Hướng dẫn sửa chữa máy tính văn phòng',
      'Lịch trình tàu hỏa liên tỉnh mùa đông',
      'Quy định hoàn trả hàng siêu thị',
    ].sort(() => Math.random() - 0.5),
    answer: topicMeta.label,
  });

  if (usedGrammar.length > 0) {
    const g = usedGrammar[0];
    qs.push({
      id: 'rq-4',
      question: `Cấu trúc ngữ pháp "${g.pattern}" được sử dụng trong bài mang ý nghĩa nào?`,
      options: [
        g.title,
        'Câu hỏi phủ định tuyệt đối trong quá khứ',
        'Thán từ chỉ sự ngạc nhiên về giá cả',
        'Lượng từ chuyên dùng cho phương tiện giao thông',
      ].sort(() => Math.random() - 0.5),
      answer: g.title,
    });
  }

  return qs;
}

async function generateWithAI(settings, vocabList, grammarList, topicMeta, lengthMode) {
  const endpoint = (settings.ai_api_url || '').trim() || 'https://api.openai.com/v1/chat/completions';
  const model = (settings.ai_model || '').trim() || 'gpt-4o-mini';
  const wordTarget = lengthMode === 'short' ? '120-180' : lengthMode === 'long' ? '320-450' : '200-300';

  const prompt = [
    `Hãy viết một bài đọc tiếng Trung giản thể tự nhiên dài khoảng ${wordTarget} chữ về chủ đề "${topicMeta.label}".`,
    `Bắt buộc lồng ghép nhiều nhất có thể các từ vựng đã học sau: ${vocabList.map((v) => `${v.hanzi}(${v.meaning_vi})`).join(', ')}.`,
    `Vận dụng các cấu trúc ngữ pháp: ${grammarList.map((g) => g.pattern).join('; ')}.`,
    'Trả về JSON thuần (không markdown) theo đúng định dạng:',
    '{"title":"...","content_zh":"...(các đoạn phân tách bằng \\n\\n)","pinyin_text":"...","translation_vi":"...","questions":[{"id":"rq-1","question":"...","options":["...","...","...","..."],"answer":"..."}]}',
  ].join('\n');

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.ai_api_key}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: 'Bạn là giáo viên tiếng Trung giàu kinh nghiệm, luôn xuất JSON hợp lệ.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) throw new Error(`AI API trả về lỗi ${res.status}`);
  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content || '';
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

async function generateReading(db, userId, options = {}) {
  const uid = Number(userId);
  const topic = TOPIC_META[options.topic] ? options.topic : 'daily';
  const topicMeta = TOPIC_META[topic];
  const hskLevel = Number(options.hsk_level || 0);
  const lengthMode = ['short', 'medium', 'long'].includes(options.length_mode) ? options.length_mode : 'medium';
  const focusDue = Boolean(options.focus_due);
  const useAI = Boolean(options.use_ai);

  const vocabLimit = lengthMode === 'short' ? 6 : lengthMode === 'long' ? 14 : 9;
  const grammarLimit = lengthMode === 'short' ? 2 : lengthMode === 'long' ? 5 : 3;

  let vocabSql = 'SELECT * FROM user_vocab WHERE user_id = ?';
  const params = [uid];
  if (hskLevel > 0) {
    vocabSql += ' AND hsk_level = ?';
    params.push(hskLevel);
  }
  vocabSql += focusDue
    ? ' ORDER BY due_at ASC, repetitions ASC, id DESC LIMIT ?'
    : ' ORDER BY RANDOM() LIMIT ?';
  params.push(vocabLimit);
  let vocabList = await db.all(vocabSql, params);

  if (vocabList.length === 0) {
    vocabList = await db.all('SELECT * FROM user_vocab WHERE user_id = ? ORDER BY id DESC LIMIT ?', [uid, vocabLimit]);
  }
  if (vocabList.length === 0) {
    vocabList = await db.all('SELECT * FROM curriculum_vocab WHERE hsk_level = 1 LIMIT ?', [vocabLimit]);
  }

  let grammarList = hskLevel > 0
    ? await db.all('SELECT * FROM user_grammar WHERE user_id = ? AND hsk_level = ? ORDER BY RANDOM() LIMIT ?', [uid, hskLevel, grammarLimit])
    : await db.all('SELECT * FROM user_grammar WHERE user_id = ? ORDER BY RANDOM() LIMIT ?', [uid, grammarLimit]);
  if (grammarList.length === 0) {
    grammarList = await db.all('SELECT * FROM user_grammar WHERE user_id = ? ORDER BY id DESC LIMIT ?', [uid, grammarLimit]);
  }

  const settings = await getUserSettings(db, uid);
  let generated = null;

  if (useAI && settings.ai_api_key) {
    try {
      generated = await generateWithAI(settings, vocabList, grammarList, topicMeta, lengthMode);
    } catch (_) {
      generated = null;
    }
  }

  const usedVocab = [];
  const usedGrammar = [];

  if (!generated || !generated.content_zh) {
    const paragraphsZh = [topicMeta.intro.zh];
    const paragraphsPinyin = [topicMeta.intro.pinyin];
    const paragraphsVi = [topicMeta.intro.vi];

    const bodySentences = [];
    const seenZh = new Set();

    for (const g of grammarList) {
      let exs = [];
      try {
        exs = JSON.parse(g.examples_json || '[]');
      } catch (_) {
        exs = [];
      }
      if (exs[0]?.zh && !seenZh.has(exs[0].zh)) {
        seenZh.add(exs[0].zh);
        bodySentences.push({
          zh: exs[0].zh,
          pinyin: exs[0].pinyin || '',
          vi: exs[0].vi || g.title,
        });
        usedGrammar.push({
          id: g.id,
          pattern: g.pattern,
          title: g.title,
          hsk_level: g.hsk_level,
        });
      }
    }

    for (const v of vocabList) {
      const zh = v.example_zh || `今天我又复习了“${v.hanzi}”这个词。`;
      const py = v.example_pinyin || `Jīntiān wǒ yòu fùxí le “${v.pinyin}” zhège cí.`;
      const vi = v.example_vi || `Hôm nay tôi lại ôn từ "${v.hanzi}" (${v.meaning_vi}).`;
      usedVocab.push({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        meaning_vi: v.meaning_vi,
        hsk_level: v.hsk_level,
        example_zh: zh,
      });
      if (!seenZh.has(zh)) {
        seenZh.add(zh);
        bodySentences.push({ zh, pinyin: py, vi });
      }
    }

    const perPara = lengthMode === 'short' ? 3 : 4;
    for (let idx = 0; idx < bodySentences.length; idx += perPara) {
      const chunk = bodySentences.slice(idx, idx + perPara);
      const bridge = BRIDGES[(idx / perPara) % BRIDGES.length];
      const paraZh = chunk.map((s, k) => (k === 0 ? `${bridge.zh}${s.zh}` : s.zh)).join('');
      const paraPy = chunk.map((s, k) => (k === 0 ? `${bridge.pinyin}${s.pinyin}` : s.pinyin)).join(' ');
      const paraVi = chunk.map((s, k) => (k === 0 ? `${bridge.vi}${s.vi}` : s.vi)).join(' ');
      paragraphsZh.push(paraZh);
      paragraphsPinyin.push(paraPy);
      paragraphsVi.push(paraVi);
    }

    if (lengthMode !== 'short') {
      paragraphsZh.push(topicMeta.outro.zh);
      paragraphsPinyin.push(topicMeta.outro.pinyin);
      paragraphsVi.push(topicMeta.outro.vi);
    }

    generated = {
      title: `${topicMeta.titleZh} (${topicMeta.titleVi})`,
      content_zh: paragraphsZh.join('\n\n'),
      pinyin_text: paragraphsPinyin.join('\n\n'),
      translation_vi: paragraphsVi.join('\n\n'),
      questions: buildComprehensionQuestions(usedVocab, usedGrammar, topicMeta),
    };
  } else {
    for (const v of vocabList) {
      usedVocab.push({
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        meaning_vi: v.meaning_vi,
        hsk_level: v.hsk_level,
      });
    }
    for (const g of grammarList) {
      usedGrammar.push({
        id: g.id,
        pattern: g.pattern,
        title: g.title,
        hsk_level: g.hsk_level,
      });
    }
  }

  const nowIso = new Date().toISOString();
  const info = await db.run(
    `INSERT INTO readings
     (user_id, title, topic, hsk_level, length_mode, content_zh, pinyin_text, translation_vi, used_vocab_json, used_grammar_json, questions_json, completed, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    [
      uid,
      generated.title,
      topic,
      hskLevel,
      lengthMode,
      generated.content_zh,
      generated.pinyin_text || '',
      generated.translation_vi || '',
      JSON.stringify(usedVocab),
      JSON.stringify(usedGrammar),
      JSON.stringify(generated.questions || []),
      nowIso,
    ]
  );

  return await db.get('SELECT * FROM readings WHERE id = ?', [info.lastInsertRowid]);
}

module.exports = {
  TOPIC_META,
  generateReading,
};
