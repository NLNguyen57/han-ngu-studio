// Bài báo tiếng Trung khởi tạo (mỗi 3 ngày cập nhật 1 bài mới từ Internet)

function daysAgoIso(days) {
  return new Date(Date.now() - days * 86400 * 1000).toISOString();
}

module.exports = function buildSeedNews() {
  return [
    {
      title: '年轻人的“城市漫步”：用脚步感受城市文化',
      source_name: '文化生活报 (Mẫu HSK 3-4)',
      source_url: 'seed://news/citywalk-china',
      published_at: daysAgoIso(6),
      hsk_level_est: 3,
      summary_vi: 'Giới trẻ Trung Quốc ngày càng ưa chuộng hình thức "City Walk" (đi bộ khám phá phố cổ, quán cà phê và bảo tàng nhỏ), thay cho những chuyến du lịch vội vã để cảm nhận sâu sắc hơn văn hóa và nhịp sống địa phương.',
      content_zh: [
        '最近两年，“城市漫步”在中国年轻人群体中变得越来越流行。跟过去紧紧张张地打卡著名景点不同，现在很多人更喜欢在周末放慢脚步，用走路的方式重新认识自己生活的城市。',
        '在北京的老胡同或者上海的安静小路上，常常可以看到年轻人一边喝咖啡，一边仔细观察周围的建筑和商店。他们不需要太复杂的计划，只要带上一部手机和好奇心，就能发现藏在街角的小书店、特色餐厅和历史文化故事。',
        '一位经常参加城市漫步的大学生说：“以前旅游总觉得特别累，因为每天都要去很多地方。现在这种轻松的方式不仅方便节约，而且让我对城市的历史和日常生活有了更真实的体会，压力也缓解了不少。”',
        '专家认为，城市漫步的流行说明当代年轻人越来越重视精神享受与文化体验。在快节奏的现代社会中，学会放慢速度、认真感受身边的风景，已经成为一种新的健康生活方式。'
      ].join('\n\n'),
      key_vocab: [
        { hanzi: '流行', pinyin: 'liúxíng', meaning_vi: 'thịnh hành, phổ biến' },
        { hanzi: '脚步', pinyin: 'jiǎobù', meaning_vi: 'bước chân, nhịp bước' },
        { hanzi: '观察', pinyin: 'guānchá', meaning_vi: 'quan sát' },
        { hanzi: '体会', pinyin: 'tǐhuì', meaning_vi: 'cảm nhận, thấu hiểu' },
        { hanzi: '缓解', pinyin: 'huǎnjiě', meaning_vi: 'xoa dịu, giảm nhẹ' },
        { hanzi: '节奏', pinyin: 'jiézòu', meaning_vi: 'nhịp điệu' }
      ]
    },
    {
      title: '人工智能如何改变现代人的语言学习方式',
      source_name: '科技前沿周刊 (Mẫu HSK 4)',
      source_url: 'seed://news/ai-language-learning',
      published_at: daysAgoIso(3),
      hsk_level_est: 4,
      summary_vi: 'Công nghệ AI và phương pháp lặp lại ngắt quãng (SRS) đang thay đổi cách học ngoại ngữ: hệ thống cá nhân hóa lộ trình, giúp người học luyện nghe chép, chỉnh sửa phát âm và tạo bài đọc từ chính vốn từ đã học.',
      content_zh: [
        '随着互联网和人工智能科技的快速发展，现代人学习外语的方式发生了显著的变化。过去大家主要依靠纸质课本和磁带练习，现在只需打开电脑或手机，就能获得丰富的学习资源。',
        '在众多学习方法中，“间隔重复”算法备受推崇。系统会记录每个生词的掌握情况，并在遗忘前提醒复习，从而大大提高记忆效率。与此同时，把已经学过的词汇和语法结合起来生成短文，能帮助学习者在真实语境中巩固知识。',
        '除此之外，智能语音技术也解决了口语练习的一大难题。学习者可以随时录制自己的发音，并与标准普通话进行对比，找出声调上的细微差别。通过反复听写句子和跟读训练，很多人逐渐克服了不敢开口的害怕心理。',
        '不过，教育专家也提醒说，科技工具虽然能提供很大帮助，但真正决定学习效果的，还是学习者每天持续不断的坚持和专注。'
      ].join('\n\n'),
      key_vocab: [
        { hanzi: '人工智能', pinyin: 'réngōng zhìnéng', meaning_vi: 'trí tuệ nhân tạo' },
        { hanzi: '显著', pinyin: 'xiǎnzhù', meaning_vi: 'rõ rệt' },
        { hanzi: '效率', pinyin: 'xiàolǜ', meaning_vi: 'hiệu suất' },
        { hanzi: '语境', pinyin: 'yǔjìng', meaning_vi: 'ngữ cảnh' },
        { hanzi: '克服', pinyin: 'kèfú', meaning_vi: 'khắc phục' },
        { hanzi: '专注', pinyin: 'zhuānzhù', meaning_vi: 'tập trung cao độ' }
      ]
    },
    {
      title: '绿色出行与环保生活成为社会新风尚',
      source_name: '社会观察网 (Mẫu HSK 4-5)',
      source_url: 'seed://news/green-lifestyle-china',
      published_at: daysAgoIso(0),
      hsk_level_est: 5,
      summary_vi: 'Giao thông xanh bằng tàu điện ngầm, xe đạp công cộng và thói quen phân loại rác, giảm túi ni-lông đang trở thành phong cách sống văn minh tại các đô thị lớn Trung Quốc.',
      content_zh: [
        '近年来，保护自然环境与倡导绿色生活逐渐成为社会各界共同关注的话题。在很多大城市里，越来越多上班族开始选择乘坐地铁、公共汽车或骑自行车上下班，这种绿色出行方式既方便又环保。',
        '除了交通选择的变化，日常生活中的环保细节也越来越受重视。许多超市鼓励顾客自带购物袋，尽量减少塑料袋的使用；同时，社区积极开展垃圾分类宣传，引导居民节约水电和各类资源。',
        '一位长期支持环保活动的志愿者表示：“保护环境并不是多么遥远的事情，关键在于养成日常好习惯。只要每个人每天多注意一点儿，就能给城市环境带来积极的影响。”',
        '专家分析指出，绿色消费理念的普及不仅有助于缓解城市交通压力，还将促进新能源与环保科技的持续创新，从而实现经济与自然环境的平衡发展。'
      ].join('\n\n'),
      key_vocab: [
        { hanzi: '倡导', pinyin: 'chàngdǎo', meaning_vi: 'khởi xướng, cổ vũ' },
        { hanzi: '关注', pinyin: 'guānzhù', meaning_vi: 'quan tâm theo dõi' },
        { hanzi: '塑料袋', pinyin: 'sùliàodài', meaning_vi: 'túi ni-lông' },
        { hanzi: '关键', pinyin: 'guānjiàn', meaning_vi: 'mấu chốt' },
        { hanzi: '促进', pinyin: 'cùjìn', meaning_vi: 'thúc đẩy' },
        { hanzi: '平衡', pinyin: 'pínghéng', meaning_vi: 'cân bằng' }
      ]
    }
  ];
};
