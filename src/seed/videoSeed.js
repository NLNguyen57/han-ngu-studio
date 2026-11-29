// Video YouTube luyện nghe chép chính tả (Dictation) khởi tạo thuộc 4 thể loại:
// story (Truyện), cartoon (Phim hoạt hình ngắn), audio (Audio hội thoại), short_film (Phim ngắn)

function daysAgoIso(days) {
  return new Date(Date.now() - days * 86400 * 1000).toISOString();
}

module.exports = function buildSeedVideos() {
  return [
    {
      video_id: 'DV1Hl0IFYUI',
      title: 'HSK 4/5 | 完美的一天 — Truyện nghe chậm tiếng Trung (Mandarin Click)',
      channel_name: 'Mandarin Click',
      category: 'story',
      hsk_level: 4,
      thumbnail_url: 'https://i.ytimg.com/vi/DV1Hl0IFYUI/mqdefault.jpg',
      description: 'Truyện ngắn tiếng Trung đọc chậm, rõ từng âm tiết giúp luyện nghe chép và làm quen với cách kể chuyện tự nhiên ở trình độ HSK 4–5.',
      published_at: daysAgoIso(9),
      transcript: [
        { start_sec: 0, end_sec: 15, hanzi: '今天天气很好，我想度过完美的一天。' },
        { start_sec: 16, end_sec: 32, hanzi: '早上我七点起床，先喝了一杯热茶。' },
        { start_sec: 33, end_sec: 50, hanzi: '下午我和好朋友一起去公园散步聊天。' },
      ],
    },
    {
      video_id: 'cqWVvbzgv-8',
      title: '许愿井 13-14 (The Wishing Well) | Hoạt hình truyện tiếng Trung (Little Fox)',
      channel_name: 'Little Fox Chinese',
      category: 'cartoon',
      hsk_level: 2,
      thumbnail_url: 'https://i.ytimg.com/vi/cqWVvbzgv-8/mqdefault.jpg',
      description: 'Phim hoạt hình ngắn kể chuyện song song ngữ cảnh trực quan, câu thoại ngắn gọn rõ ràng, phù hợp luyện nghe chép từ vựng cơ bản.',
      published_at: daysAgoIso(6),
      transcript: [
        { start_sec: 0, end_sec: 18, hanzi: '森林里有一口神奇的许愿井。' },
        { start_sec: 19, end_sec: 35, hanzi: '大家每天都来这里许下自己的愿望。' },
      ],
    },
    {
      video_id: 'ODq3G0K8vmo',
      title: '学校的戏剧 School Play | 小猪佩奇 | Hoạt hình Peppa Pig tiếng Trung',
      channel_name: 'Peppa Pig Chinese Official',
      category: 'cartoon',
      hsk_level: 2,
      thumbnail_url: 'https://i.ytimg.com/vi/ODq3G0K8vmo/mqdefault.jpg',
      description: 'Tập hoạt hình ngắn vui nhộn về vở kịch ở trường học của Peppa Pig, thoại đời thường gần gũi với tốc độ tự nhiên.',
      published_at: daysAgoIso(3),
      transcript: [
        { start_sec: 0, end_sec: 15, hanzi: '今天学校要准备一场有趣的戏剧表演。' },
        { start_sec: 16, end_sec: 30, hanzi: '佩奇和朋友们都很高兴地练习台词。' },
      ],
    },
    {
      video_id: 'ys4a3kOTh7g',
      title: 'Elementary | Need a Sofa? — Audio hội thoại mua sắm (ChinesePod)',
      channel_name: 'ChinesePodTV',
      category: 'audio',
      hsk_level: 2,
      thumbnail_url: 'https://i.ytimg.com/vi/ys4a3kOTh7g/mqdefault.jpg',
      description: 'Audio hội thoại thực tế về tình huống mua đồ nội thất, phân tích câu ngắn dễ nghe chép lại từng lượt thoại.',
      published_at: daysAgoIso(3),
      transcript: [
        { start_sec: 0, end_sec: 20, hanzi: '我们家里需要买一张新沙发。' },
        { start_sec: 21, end_sec: 40, hanzi: '你觉得这张颜色怎么样，多少钱？' },
      ],
    },
    {
      video_id: 'ufZoeNJK_WE',
      title: 'HSK 1 Lesson 4: Food & Drink | Phim ngắn trực quan tiếng Trung',
      channel_name: 'Comprehensible Chinese',
      category: 'short_film',
      hsk_level: 1,
      thumbnail_url: 'https://i.ytimg.com/vi/ufZoeNJK_WE/mqdefault.jpg',
      description: 'Video tình huống trực quan cho người mới học HSK 1 về chủ đề đồ ăn và thức uống, phát âm chuẩn rõ để luyện Dictation ngay từ ngày đầu.',
      published_at: daysAgoIso(0),
      transcript: [
        { start_sec: 0, end_sec: 18, hanzi: '我想喝茶，不想喝咖啡。' },
        { start_sec: 19, end_sec: 36, hanzi: '中午你想吃米饭还是吃面条？' },
      ],
    },
  ];
};
