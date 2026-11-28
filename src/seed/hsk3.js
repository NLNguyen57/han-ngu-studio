// Giáo trình chuẩn HSK 3 - Từ vựng, Ngữ pháp & Câu Dictation

const HSK3_VOCAB = [
  // Bài 1-2
  { hanzi: '周末', pinyin: 'zhōumò', meaning_vi: 'cuối tuần', pos: 'danh từ', hsk_level: 3, lesson: 1, example_zh: '周末你有什么打算？', example_pinyin: 'Zhōumò nǐ yǒu shénme dǎsuàn?', example_vi: 'Cuối tuần bạn có dự định gì?' },
  { hanzi: '打算', pinyin: 'dǎsuàn', meaning_vi: 'dự định, tính toán', pos: 'động từ/danh từ', hsk_level: 3, lesson: 1, example_zh: '我打算跟朋友去爬山。', example_pinyin: 'Wǒ dǎsuàn gēn péngyou qù páshān.', example_vi: 'Tôi dự định đi leo núi cùng bạn.' },
  { hanzi: '一直', pinyin: 'yìzhí', meaning_vi: 'luôn luôn, đi thẳng', pos: 'phó từ', hsk_level: 3, lesson: 1, example_zh: '往前一直走就是地铁站。', example_pinyin: 'Wǎng qián yìzhí zǒu jiù shì dìtiězhàn.', example_vi: 'Đi thẳng về phía trước chính là ga tàu điện ngầm.' },
  { hanzi: '游戏', pinyin: 'yóuxì', meaning_vi: 'trò chơi', pos: 'danh từ', hsk_level: 3, lesson: 1, example_zh: '别总是玩电脑游戏了。', example_pinyin: 'Bié zǒngshì wán diànnǎo yóuxì le.', example_vi: 'Đừng suốt ngày chơi game máy tính nữa.' },
  { hanzi: '作业', pinyin: 'zuòyè', meaning_vi: 'bài tập về nhà', pos: 'danh từ', hsk_level: 3, lesson: 1, example_zh: '写完作业再看电视吧。', example_pinyin: 'Xiěwán zuòyè zài kàn diànshì ba.', example_vi: 'Làm xong bài tập rồi hãy xem tivi nhé.' },
  { hanzi: '搬', pinyin: 'bān', meaning_vi: 'chuyển (nhà), khuân', pos: 'động từ', hsk_level: 3, lesson: 2, example_zh: '我们下个月要搬家了。', example_pinyin: 'Wǒmen xià gè yuè yào bānjiā le.', example_vi: 'Tháng sau chúng tôi phải chuyển nhà rồi.' },
  { hanzi: '容易', pinyin: 'róngyì', meaning_vi: 'dễ dàng', pos: 'tính từ', hsk_level: 3, lesson: 2, example_zh: '学好一门语言不容易。', example_pinyin: 'Xuéhǎo yì mén yǔyán bù róngyì.', example_vi: 'Học giỏi một ngoại ngữ không hề dễ dàng.' },
  // Bài 3-4
  { hanzi: '饮料', pinyin: 'yǐnliào', meaning_vi: 'đồ uống, nước giải khát', pos: 'danh từ', hsk_level: 3, lesson: 3, example_zh: '夏天喝冷饮料很舒服。', example_pinyin: 'Xiàtiān hē lěng yǐnliào hěn shūfu.', example_vi: 'Mùa hè uống đồ uống lạnh rất dễ chịu.' },
  { hanzi: '或者', pinyin: 'huòzhě', meaning_vi: 'hoặc là (trong câu trần thuật)', pos: 'liên từ', hsk_level: 3, lesson: 3, example_zh: '我们坐火车或者坐飞机去。', example_pinyin: 'Wǒmen zuò huǒchē huòzhě zuò fēijī qù.', example_vi: 'Chúng ta đi tàu hỏa hoặc đi máy bay.' },
  { hanzi: '舒服', pinyin: 'shūfu', meaning_vi: 'thoải mái, dễ chịu', pos: 'tính từ', hsk_level: 3, lesson: 3, example_zh: '穿这双鞋很舒服。', example_pinyin: 'Chuān zhè shuāng xié hěn shūfu.', example_vi: 'Đi đôi giày này rất thoải mái.' },
  { hanzi: '方便', pinyin: 'fāngbiàn', meaning_vi: 'thuận tiện, tiện lợi', pos: 'tính từ', hsk_level: 3, lesson: 3, example_zh: '住在市中心买东西很方便。', example_pinyin: 'Zhù zài shì zhōngxīn mǎi dōngxi hěn fāngbiàn.', example_vi: 'Sống ở trung tâm thành phố mua sắm rất tiện lợi.' },
  { hanzi: '比赛', pinyin: 'bǐsài', meaning_vi: 'cuộc thi, thi đấu', pos: 'động từ/danh từ', hsk_level: 3, lesson: 4, example_zh: '明天的汉语演讲比赛很重要。', example_pinyin: 'Míngtiān de Hànyǔ yǎnjiǎng bǐsài hěn zhòngyào.', example_vi: 'Cuộc thi hùng biện tiếng Hán ngày mai rất quan trọng.' },
  { hanzi: '照片', pinyin: 'zhàopiàn', meaning_vi: 'bức ảnh', pos: 'danh từ', hsk_level: 3, lesson: 4, example_zh: '这张照片拍得真好。', example_pinyin: 'Zhè zhāng zhàopiàn pāi de zhēn hǎo.', example_vi: 'Bức ảnh này chụp thật đẹp.' },
  { hanzi: '认真', pinyin: 'rènzhēn', meaning_vi: 'chăm chỉ, nghiêm túc', pos: 'tính từ', hsk_level: 3, lesson: 4, example_zh: '她工作一直很认真。', example_pinyin: 'Tā gōngzuò yìzhí hěn rènzhēn.', example_vi: 'Cô ấy làm việc luôn rất nghiêm túc.' },
  // Bài 5-6
  { hanzi: '发烧', pinyin: 'fāshāo', meaning_vi: 'bị sốt', pos: 'động từ', hsk_level: 3, lesson: 5, example_zh: '孩子有点儿发烧，快带他去医院。', example_pinyin: 'Háizi yǒudiǎnr fāshāo, kuài dài tā qù yīyuàn.', example_vi: 'Đứa trẻ hơi bị sốt, mau đưa bé đến bệnh viện.' },
  { hanzi: '照顾', pinyin: 'zhàogù', meaning_vi: 'chăm sóc', pos: 'động từ', hsk_level: 3, lesson: 5, example_zh: '谢谢你这几天照顾我。', example_pinyin: 'Xièxie nǐ zhè jǐ tiān zhàogù wǒ.', example_vi: 'Cảm ơn bạn mấy ngày nay đã chăm sóc tôi.' },
  { hanzi: '锻炼', pinyin: 'duànliàn', meaning_vi: 'rèn luyện, tập luyện', pos: 'động từ', hsk_level: 3, lesson: 5, example_zh: '爷爷每天早上在公园锻炼身体。', example_pinyin: 'Yéye měitiān zǎoshang zài gōngyuán duànliàn shēntǐ.', example_vi: 'Ông nội mỗi sáng tập thể dục ở công viên.' },
  { hanzi: '眼镜', pinyin: 'yǎnjìng', meaning_vi: 'kính mắt', pos: 'danh từ', hsk_level: 3, lesson: 6, example_zh: '我的眼镜放在桌子上，怎么不见了？', example_pinyin: 'Wǒ de yǎnjìng fàng zài zhuōzi shàng, zěnme bújiàn le?', example_vi: 'Kính của tôi để trên bàn, sao không thấy đâu rồi?' },
  { hanzi: '突然', pinyin: 'tūrán', meaning_vi: 'đột nhiên, bỗng nhiên', pos: 'tính từ/phó từ', hsk_level: 3, lesson: 6, example_zh: '刚才还是晴天，怎么突然下雨了？', example_pinyin: 'Gāngcái hái shì qíngtiān, zěnme tūrán xiàyǔ le?', example_vi: 'Vừa nãy trời còn nắng, sao tự dưng lại mưa rồi?' },
  { hanzi: '离开', pinyin: 'líkāi', meaning_vi: 'rời khỏi', pos: 'động từ', hsk_level: 3, lesson: 6, example_zh: '他下周要离开北京去广州。', example_pinyin: 'Tā xià zhōu yào líkāi Běijīng qù Guǎngzhōu.', example_vi: 'Tuần sau anh ấy phải rời Bắc Kinh đi Quảng Châu.' },
  // Bài 7-8
  { hanzi: '同事', pinyin: 'tóngshì', meaning_vi: 'đồng nghiệp', pos: 'danh từ', hsk_level: 3, lesson: 7, example_zh: '我和同事们一起去吃午饭。', example_pinyin: 'Wǒ hé tóngshìmen yìqǐ qù chī wǔfàn.', example_vi: 'Tôi cùng các đồng nghiệp đi ăn trưa.' },
  { hanzi: '银行', pinyin: 'yínháng', meaning_vi: 'ngân hàng', pos: 'danh từ', hsk_level: 3, lesson: 7, example_zh: '姐姐在银行工作五年了。', example_pinyin: 'Jiějie zài yínháng gōngzuò wǔ nián le.', example_vi: 'Chị gái đã làm việc ở ngân hàng năm năm rồi.' },
  { hanzi: '感兴趣', pinyin: 'gǎn xìngqù', meaning_vi: 'có hứng thú với', pos: 'cụm từ', hsk_level: 3, lesson: 7, example_zh: '我对中国历史很感兴趣。', example_pinyin: 'Wǒ duì Zhōngguó lìshǐ hěn gǎn xìngqù.', example_vi: 'Tôi rất hứng thú với lịch sử Trung Quốc.' },
  { hanzi: '变化', pinyin: 'biànhuà', meaning_vi: 'thay đổi, biến hóa', pos: 'động từ/danh từ', hsk_level: 3, lesson: 8, example_zh: '这几年城市的变化真大。', example_pinyin: 'Zhè jǐ nián chéngshì de biànhuà zhēn dà.', example_vi: 'Mấy năm nay sự thay đổi của thành phố thật lớn.' },
  { hanzi: '安静', pinyin: 'ānjìng', meaning_vi: 'yên tĩnh', pos: 'tính từ', hsk_level: 3, lesson: 8, example_zh: '图书馆里非常安静。', example_pinyin: 'Túshūguǎn lǐ fēicháng ānjìng.', example_vi: 'Trong thư viện vô cùng yên tĩnh.' },
  { hanzi: '影响', pinyin: 'yǐngxiǎng', meaning_vi: 'ảnh hưởng', pos: 'động từ/danh từ', hsk_level: 3, lesson: 8, example_zh: '天气变化影响了大家的计划。', example_pinyin: 'Tiānqì biànhuà yǐngxiǎng le dàjiā de jìhuà.', example_vi: 'Thời tiết thay đổi đã ảnh hưởng đến kế hoạch của mọi người.' },
  // Bài 9-10
  { hanzi: '文化', pinyin: 'wénhuà', meaning_vi: 'văn hóa', pos: 'danh từ', hsk_level: 3, lesson: 9, example_zh: '学习语言能帮我们了解当地文化。', example_pinyin: 'Xuéxí yǔyán néng bāng wǒmen liǎojiě dāngdì wénhuà.', example_vi: 'Học ngoại ngữ giúp chúng ta hiểu biết văn hóa bản địa.' },
  { hanzi: '水平', pinyin: 'shuǐpíng', meaning_vi: 'trình độ', pos: 'danh từ', hsk_level: 3, lesson: 9, example_zh: '最近你的汉语水平提高得很快。', example_pinyin: 'Zuìjìn nǐ de Hànyǔ shuǐpíng tígāo de hěn kuài.', example_vi: 'Dạo này trình độ tiếng Hán của bạn tiến bộ rất nhanh.' },
  { hanzi: '提高', pinyin: 'tígāo', meaning_vi: 'nâng cao, cải thiện', pos: 'động từ', hsk_level: 3, lesson: 9, example_zh: '多听多说可以提高口语能力。', example_pinyin: 'Duō tīng duō shuō kěyǐ tígāo kǒuyǔ nénglì.', example_vi: 'Nghe nhiều nói nhiều có thể nâng cao khả năng khẩu ngữ.' },
  { hanzi: '练习', pinyin: 'liànxí', meaning_vi: 'luyện tập, bài tập', pos: 'động từ/danh từ', hsk_level: 3, lesson: 9, example_zh: '每天都要做听力练习。', example_pinyin: 'Měitiān dōu yào zuò tīnglì liànxí.', example_vi: 'Mỗi ngày đều phải làm bài tập luyện nghe.' },
  { hanzi: '环境', pinyin: 'huánjìng', meaning_vi: 'môi trường', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '这里的学习环境特别好。', example_pinyin: 'Zhèlǐ de xuéxí huánjìng tèbié hǎo.', example_vi: 'Môi trường học tập ở đây đặc biệt tốt.' },
  { hanzi: '解决', pinyin: 'jiějué', meaning_vi: 'giải quyết', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '我们一起想办法解决这个问题。', example_pinyin: 'Wǒmen yìqǐ xiǎng bànfǎ jiějué zhège wèntí.', example_vi: 'Chúng ta cùng nghĩ cách giải quyết vấn đề này.' },
  { hanzi: '决定', pinyin: 'juédìng', meaning_vi: 'quyết định', pos: 'động từ/danh từ', hsk_level: 3, lesson: 10, example_zh: '我决定明年参加HSK考试。', example_pinyin: 'Wǒ juédìng míngnián cānjiā HSK kǎoshì.', example_vi: 'Tôi quyết định năm sau tham gia kỳ thi HSK.' },
  { hanzi: '选择', pinyin: 'xuǎnzé', meaning_vi: 'lựa chọn', pos: 'động từ/danh từ', hsk_level: 3, lesson: 10, example_zh: '你可以选择自己喜欢的专业。', example_pinyin: 'Nǐ kěyǐ xuǎnzé zìjǐ xǐhuan de zhuānyè.', example_vi: 'Bạn có thể chọn chuyên ngành mà mình yêu thích.' },
  { hanzi: '习惯', pinyin: 'xíguàn', meaning_vi: 'thói quen, quen với', pos: 'danh từ/động từ', hsk_level: 3, lesson: 10, example_zh: '我已经习惯每天背十个生词。', example_pinyin: 'Wǒ yǐjīng xíguàn měitiān bèi shí gè shēngcí.', example_vi: 'Tôi đã quen với việc mỗi ngày học thuộc mười từ mới.' },
  { hanzi: '参加', pinyin: 'cānjiā', meaning_vi: 'tham gia', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '你想参加中文角活动吗？', example_pinyin: 'Nǐ xiǎng cānjiā Zhōngwén jiǎo huódòng ma?', example_vi: 'Bạn muốn tham gia hoạt động câu lạc bộ tiếng Trung không?' },
  { hanzi: '检查', pinyin: 'jiǎnchá', meaning_vi: 'kiểm tra', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '交卷以前请再检查一遍。', example_pinyin: 'Jiāojuàn yǐqián qǐng zài jiǎnchá yí biàn.', example_vi: 'Trước khi nộp bài hãy kiểm tra lại một lượt.' },
  { hanzi: '复习', pinyin: 'fùxí', meaning_vi: 'ôn tập', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '睡前复习生词记得最牢。', example_pinyin: 'Shuì qián fùxí shēngcí jì de zuì láo.', example_vi: 'Ôn tập từ mới trước khi ngủ sẽ nhớ lâu nhất.' },
  { hanzi: '办法', pinyin: 'bànfǎ', meaning_vi: 'cách làm, biện pháp', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '别着急，一定会有办法的。', example_pinyin: 'Bié zháojí, yídìng huì yǒu bànfǎ de.', example_vi: 'Đừng lo lắng, nhất định sẽ có cách thôi.' },
  { hanzi: '清楚', pinyin: 'qīngchu', meaning_vi: 'rõ ràng', pos: 'tính từ', hsk_level: 3, lesson: 10, example_zh: '他讲得非常清楚，我全明白了。', example_pinyin: 'Tā jiǎng de fēicháng qīngchu, wǒ quán míngbai le.', example_vi: 'Anh ấy giảng rất rõ ràng, tôi hiểu hết rồi.' },
  { hanzi: '明白', pinyin: 'míngbai', meaning_vi: 'hiểu rõ', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '你明白我的意思吗？', example_pinyin: 'Nǐ míngbai wǒ de yìsi ma?', example_vi: 'Bạn có hiểu ý của tôi không?' },
  { hanzi: '关心', pinyin: 'guānxīn', meaning_vi: 'quan tâm', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '老师很关心学生的生活。', example_pinyin: 'Lǎoshī hěn guānxīn xuésheng de shēnghuó.', example_vi: 'Thầy cô giáo rất quan tâm đến đời sống của học sinh.' },
  { hanzi: '害怕', pinyin: 'hàipà', meaning_vi: 'sợ hãi', pos: 'động từ', hsk_level: 3, lesson: 10, example_zh: '不要害怕说错，大胆练习吧！', example_pinyin: 'Búyào hàipà shuōcuò, dàdǎn liànxí ba!', example_vi: 'Đừng sợ nói sai, hãy mạnh dạn luyện tập đi!' },
  { hanzi: '难过', pinyin: 'nánguò', meaning_vi: 'buồn bã', pos: 'tính từ', hsk_level: 3, lesson: 10, example_zh: '听到这个消息，她很难过。', example_pinyin: 'Tīngdào zhège xiāoxi, tā hěn nánguò.', example_vi: 'Nghe được tin này, cô ấy rất buồn.' },
  { hanzi: '热情', pinyin: 'rèqíng', meaning_vi: 'nhiệt tình', pos: 'tính từ', hsk_level: 3, lesson: 10, example_zh: '这里的服务员非常热情。', example_pinyin: 'Zhèlǐ de fúwùyuán fēicháng rèqíng.', example_vi: 'Nhân viên phục vụ ở đây rất nhiệt tình.' },
  { hanzi: '特别', pinyin: 'tèbié', meaning_vi: 'đặc biệt', pos: 'phó từ/tính từ', hsk_level: 3, lesson: 10, example_zh: '我特别喜欢这种安静的咖啡馆。', example_pinyin: 'Wǒ tèbié xǐhuan zhè zhǒng ānjìng de kāfēiguǎn.', example_vi: 'Tôi đặc biệt thích quán cà phê yên tĩnh kiểu này.' },
  { hanzi: '主要', pinyin: 'zhǔyào', meaning_vi: 'chủ yếu, chính', pos: 'tính từ', hsk_level: 3, lesson: 10, example_zh: '学习中文主要靠多加练习。', example_pinyin: 'Xuéxí Zhōngwén zhǔyào kào duō jiā liànxí.', example_vi: 'Học tiếng Trung chủ yếu dựa vào việc luyện tập nhiều.' },
  { hanzi: '世界', pinyin: 'shìjiè', meaning_vi: 'thế giới', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '我想去看看外面的世界。', example_pinyin: 'Wǒ xiǎng qù kànkan wàimiàn de shìjiè.', example_vi: 'Tôi muốn đi xem thế giới bên ngoài.' },
  { hanzi: '历史', pinyin: 'lìshǐ', meaning_vi: 'lịch sử', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '西安是一座有名的历史城市。', example_pinyin: 'Xī’ān shì yí zuò yǒumíng de lìshǐ chéngshì.', example_vi: 'Tây An là một thành phố lịch sử nổi tiếng.' },
  { hanzi: '图书馆', pinyin: 'túshūguǎn', meaning_vi: 'thư viện', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '周末我常常去图书馆复习。', example_pinyin: 'Zhōumò wǒ chángcháng qù túshūguǎn fùxí.', example_vi: 'Cuối tuần tôi thường đến thư viện ôn tập.' },
  { hanzi: '地铁', pinyin: 'dìtiě', meaning_vi: 'tàu điện ngầm', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '坐地铁去机场既快又方便。', example_pinyin: 'Zuò dìtiě qù jīchǎng jì kuài yòu fāngbiàn.', example_vi: 'Đi tàu điện ngầm ra sân bay vừa nhanh vừa tiện.' },
  { hanzi: '护照', pinyin: 'hùzhào', meaning_vi: 'hộ chiếu', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '出国旅游一定不能忘带护照。', example_pinyin: 'Chūguó lǚyóu yídìng bù néng wàng dài hùzhào.', example_vi: 'Đi du lịch nước ngoài nhất định không được quên mang hộ chiếu.' },
  { hanzi: '行李箱', pinyin: 'xínglixiāng', meaning_vi: 'vali hành lý', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '请把你的行李箱放在这里。', example_pinyin: 'Qǐng bǎ nǐ de xínglixiāng fàng zài zhèlǐ.', example_vi: 'Vui lòng đặt vali hành lý của bạn ở đây.' },
  { hanzi: '成绩', pinyin: 'chéngjì', meaning_vi: 'thành tích, điểm số', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '这次考试我取得了很好的成绩。', example_pinyin: 'Zhè cì kǎoshì wǒ qǔdé le hěn hǎo de chéngjì.', example_vi: 'Kỳ thi lần này tôi đạt được thành tích rất tốt.' },
  { hanzi: '聪明', pinyin: 'cōngming', meaning_vi: 'thông minh', pos: 'tính từ', hsk_level: 3, lesson: 10, example_zh: '这个小男孩非常聪明。', example_pinyin: 'Zhège xiǎo nánhái fēicháng cōngming.', example_vi: 'Cậu bé này vô cùng thông minh.' },
  { hanzi: '重要', pinyin: 'zhòngyào', meaning_vi: 'quan trọng', pos: 'tính từ', hsk_level: 3, lesson: 10, example_zh: '发音标准对学语言很重要。', example_pinyin: 'Fāyīn biāozhǔn duì xué yǔyán hěn zhòngyào.', example_vi: 'Phát âm chuẩn rất quan trọng đối với việc học ngôn ngữ.' },
  { hanzi: '声音', pinyin: 'shēngyīn', meaning_vi: 'âm thanh, giọng nói', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '请把录音的声音开大一点儿。', example_pinyin: 'Qǐng bǎ lùyīn de shēngyīn kāi dà yìdiǎnr.', example_vi: 'Hãy mở tiếng đoạn ghi âm to lên một chút.' },
  { hanzi: '新闻', pinyin: 'xīnwén', meaning_vi: 'tin tức, bản tin', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '我每天都看一篇中文新闻。', example_pinyin: 'Wǒ měitiān dōu kàn yì piān Zhōngwén xīnwén.', example_vi: 'Mỗi ngày tôi đều đọc một bài tin tức tiếng Trung.' },
  { hanzi: '比较', pinyin: 'bǐjiào', meaning_vi: 'tương đối, khá; so sánh', pos: 'phó từ/động từ', hsk_level: 3, lesson: 10, example_zh: '这篇文章的内容比较简单。', example_pinyin: 'Zhè piān wénzhāng de nèiróng bǐjiào jiǎndān.', example_vi: 'Nội dung của bài viết này tương đối đơn giản.' },
  { hanzi: '刚才', pinyin: 'gāngcái', meaning_vi: 'vừa nãy, ban nãy', pos: 'danh từ', hsk_level: 3, lesson: 10, example_zh: '刚才有人给你打电话了。', example_pinyin: 'Gāngcái yǒurén gěi nǐ dǎ diànhuà le.', example_vi: 'Vừa nãy có người gọi điện cho bạn đấy.' },
];

const HSK3_GRAMMAR = [
  {
    code: 'HSK3-G01',
    pattern: 'A 把 B + Động từ + Thành phần khác',
    title: 'Câu chữ 把 (Xử lý đối tượng)',
    hsk_level: 3,
    lesson: 12,
    explanation_vi: 'Nhấn mạnh hành động tác động lên tân ngữ B làm B thay đổi trạng thái hoặc vị trí. B thường là vật xác định và sau động từ BẮT BUỘC có thành phần bổ sung (了, 完, 到, 在..., 给...).',
    usage_note: 'Không dùng động từ không có bổ ngữ/trợ từ phía sau (sai: 我把书看 -> đúng: 我把书看完了).',
    examples: [
      { zh: '请把你的护照放在桌子上。', pinyin: 'Qǐng bǎ nǐ de hùzhào fàng zài zhuōzi shàng.', vi: 'Xin hãy đặt hộ chiếu của bạn lên trên bàn.', blank_target: '把', tokens: ['请', '把', '你的', '护照', '放在', '桌子上', '。'] },
      { zh: '我已经把今天的作业做完了。', pinyin: 'Wǒ yǐjīng bǎ jīntiān de zuòyè zuòwán le.', vi: 'Tôi đã làm xong bài tập hôm nay rồi.', blank_target: '把', tokens: ['我', '已经', '把', '今天的', '作业', '做完了', '。'] }
    ]
  },
  {
    code: 'HSK3-G02',
    pattern: 'A 被 B + Động từ + Thành phần khác',
    title: 'Câu bị động với 被',
    hsk_level: 3,
    lesson: 13,
    explanation_vi: 'Biểu thị chủ ngữ A chịu tác động của hành vi do B gây ra. Nếu không cần nêu tác nhân B, có thể dùng trực tiếp A 被 + Động từ + ...',
    usage_note: 'Cấu trúc phủ định hoặc động từ năng nguyện (想, 能, 没, 不) đặt TRƯỚC 被.',
    examples: [
      { zh: '我的自行车被弟弟骑走了。', pinyin: 'Wǒ de zìxíngchē bèi dìdi qízǒu le.', vi: 'Xe đạp của tôi bị em trai đạp đi mất rồi.', blank_target: '被', tokens: ['我的', '自行车', '被', '弟弟', '骑走了', '。'] },
      { zh: '桌上的饮料被谁喝了？', pinyin: 'Zhuō shàng de yǐnliào bèi shéi hē le?', vi: 'Đồ uống trên bàn bị ai uống rồi thế?', blank_target: '被', tokens: ['桌上的', '饮料', '被', '谁', '喝了', '？'] }
    ]
  },
  {
    code: 'HSK3-G03',
    pattern: '越 A 越 B',
    title: 'Cấu trúc càng... càng... (越……越……)',
    hsk_level: 3,
    lesson: 15,
    explanation_vi: 'Diễn đạt mức độ của B biến đổi tỉ lệ thuận theo sự thay đổi của A. Có thể cùng một chủ ngữ hoặc hai chủ ngữ: 越来越 + Adj/V tâm lý.',
    usage_note: 'Không thêm 很, 非常 trước B trong cấu trúc 越…越…',
    examples: [
      { zh: '你的汉语说得越来越流利了。', pinyin: 'Nǐ de Hànyǔ shuō de yuèláiyuè liúlì le.', vi: 'Tiếng Hán của bạn nói càng ngày càng trôi chảy rồi.', blank_target: '越来越', tokens: ['你的', '汉语', '说得', '越来越', '流利', '了', '。'] },
      { zh: '天气越冷，我越想喝热茶。', pinyin: 'Tiānqì yuè lěng, wǒ yuè xiǎng hē rè chá.', vi: 'Trời càng lạnh, tôi càng muốn uống trà nóng.', blank_target: '越', tokens: ['天气', '越冷', '，', '我', '越想', '喝', '热茶', '。'] }
    ]
  },
  {
    code: 'HSK3-G04',
    pattern: '虽然……，但是……',
    title: 'Câu phức nhượng bộ 虽然……但是……',
    hsk_level: 3,
    lesson: 14,
    explanation_vi: 'Nối hai vế tương phản nhau: Tuy... nhưng... Có thể dùng cả hai hoặc lược bỏ 虽然 trong khẩu ngữ.',
    usage_note: 'Không được dùng 不过/可是 cùng lúc với 但是 trong cùng một vế.',
    examples: [
      { zh: '虽然汉字很难，但是我非常喜欢学。', pinyin: 'Suīrán Hànzì hěn nán, dànshì wǒ fēicháng xǐhuan xué.', vi: 'Tuy chữ Hán rất khó, nhưng tôi vô cùng thích học.', blank_target: '但是', tokens: ['虽然', '汉字', '很难', '，', '但是', '我', '非常', '喜欢', '学', '。'] },
      { zh: '虽然今天工作很累，但是他还是很认真。', pinyin: 'Suīrán jīntiān gōngzuò hěn lèi, dànshì tā háishì hěn rènzhēn.', vi: 'Tuy hôm nay công việc rất mệt nhưng anh ấy vẫn rất nghiêm túc.', blank_target: '虽然', tokens: ['虽然', '今天', '工作', '很累', '，', '但是', '他', '还是', '很认真', '。'] }
    ]
  },
  {
    code: 'HSK3-G05',
    pattern: '对……感兴趣 / 对……有影响',
    title: 'Giới từ 对 (đối với)',
    hsk_level: 3,
    lesson: 7,
    explanation_vi: 'Chỉ đối tượng tiếp nhận thái độ, tình cảm hoặc sự tác động. Thường dùng: A 对 B 感兴趣 (A có hứng thú với B), 对身体好.',
    usage_note: 'Phó từ chỉ mức độ như 很, 非常 đặt trước 感兴趣, không đặt trước 对.',
    examples: [
      { zh: '我对中国历史和文化很感兴趣。', pinyin: 'Wǒ duì Zhōngguó lìshǐ hé wénhuà hěn gǎn xìngqù.', vi: 'Tôi rất hứng thú với lịch sử và văn hóa Trung Quốc.', blank_target: '感兴趣', tokens: ['我', '对', '中国', '历史', '和', '文化', '很', '感兴趣', '。'] },
      { zh: '每天锻炼对身体健康很有帮助。', pinyin: 'Měitiān duànliàn duì shēntǐ jiànkāng hěn yǒu bāngzhù.', vi: 'Mỗi ngày tập luyện rất có ích cho sức khỏe cơ thể.', blank_target: '对', tokens: ['每天', '锻炼', '对', '身体', '健康', '很', '有帮助', '。'] }
    ]
  },
  {
    code: 'HSK3-G06',
    pattern: '……，或者…… / 还是……',
    title: 'Phân biệt lựa chọn 或者 và 还是',
    hsk_level: 3,
    lesson: 3,
    explanation_vi: 'Cả hai đều có nghĩa "hoặc/hay là", nhưng "或者" dùng trong câu trần thuật, còn "还是" dùng trong câu hỏi lựa chọn.',
    usage_note: 'Nếu câu có "不知道 + mệnh đề chứa lựa chọn" vẫn dùng 还是 vì mang tính nghi vấn gián tiếp.',
    examples: [
      { zh: '周末我打算去图书馆，或者在家复习生词。', pinyin: 'Zhōumò wǒ dǎsuàn qù túshūguǎn, huòzhě zài jiā fùxí shēngcí.', vi: 'Cuối tuần tôi định đi thư viện, hoặc ôn từ mới ở nhà.', blank_target: '或者', tokens: ['周末', '我', '打算', '去', '图书馆', '，', '或者', '在家', '复习', '生词', '。'] },
      { zh: '你选择坐地铁还是坐公共汽车？', pinyin: 'Nǐ xuǎnzé zuò dìtiě háishi zuò gōnggòng qìchē?', vi: 'Bạn chọn đi tàu điện ngầm hay đi xe buýt?', blank_target: '还是', tokens: ['你', '选择', '坐', '地铁', '还是', '坐', '公共汽车', '？'] }
    ]
  },
  {
    code: 'HSK3-G07',
    pattern: '……了……就……',
    title: 'Liên tiếp hành động với ……了……就……',
    hsk_level: 3,
    lesson: 10,
    explanation_vi: 'Biểu thị hành động thứ hai xảy ra ngay sau khi hành động thứ nhất hoàn tất (làm xong A liền làm B).',
    usage_note: 'Nếu có hai chủ ngữ khác nhau, 就 đặt sau chủ ngữ thứ hai.',
    examples: [
      { zh: '我做完了作业就去睡觉。', pinyin: 'Wǒ zuòwán le zuòyè jiù qù shuìjiào.', vi: 'Tôi làm xong bài tập liền đi ngủ.', blank_target: '就', tokens: ['我', '做完了', '作业', '就', '去', '睡觉', '。'] },
      { zh: '她到了北京就给我发短信。', pinyin: 'Tā dào le Běijīng jiù gěi wǒ fā duǎnxìn.', vi: 'Cô ấy đến Bắc Kinh liền nhắn tin cho tôi.', blank_target: '就', tokens: ['她', '到了', '北京', '就', '给我', '发短信', '。'] }
    ]
  },
  {
    code: 'HSK3-G08',
    pattern: '如果……，(那么)就……',
    title: 'Câu điều kiện giả thiết 如果……就……',
    hsk_level: 3,
    lesson: 16,
    explanation_vi: 'Nêu điều kiện giả định ở vế đầu (如果: nếu như) và kết quả tương ứng ở vế sau (就: thì).',
    usage_note: 'Trong câu kết quả luôn đặt 就 sau chủ ngữ vế 2.',
    examples: [
      { zh: '如果明天天气好，我们就去爬山。', pinyin: 'Rúguǒ míngtiān tiānqì hǎo, wǒmen jiù qù páshān.', vi: 'Nếu ngày mai thời tiết đẹp, chúng ta sẽ đi leo núi.', blank_target: '如果', tokens: ['如果', '明天', '天气好', '，', '我们', '就', '去', '爬山', '。'] },
      { zh: '如果你不明白，就再问一次老师吧。', pinyin: 'Rúguǒ nǐ bù míngbai, jiù zài wèn yí cì lǎoshī ba.', vi: 'Nếu bạn chưa hiểu thì hãy hỏi lại thầy giáo một lần nữa nhé.', blank_target: '如果', tokens: ['如果', '你', '不明白', '，', '就', '再问一次', '老师', '吧', '。'] }
    ]
  },
  {
    code: 'HSK3-G09',
    pattern: '不但……，而且……',
    title: 'Câu phức tăng tiến 不但……而且……',
    hsk_level: 3,
    lesson: 18,
    explanation_vi: 'Biểu thị ý nghĩa không chỉ... mà còn... Nếu hai vế cùng chủ ngữ thì 不但 đặt sau chủ ngữ; khác chủ ngữ thì đặt trước chủ ngữ.',
    usage_note: 'Thường đi cùng 还, 也 ở vế sau.',
    examples: [
      { zh: '这家咖啡馆不仅安静，而且环境特别好。', pinyin: 'Zhè jiā kāfēiguǎn bùjǐn ānjìng, érqiě huánjìng tèbié hǎo.', vi: 'Quán cà phê này không chỉ yên tĩnh mà môi trường còn đặc biệt tốt.', blank_target: '而且', tokens: ['这家', '咖啡馆', '不仅', '安静', '，', '而且', '环境', '特别好', '。'] },
      { zh: '她不但会说汉语，而且写汉字也很好看。', pinyin: 'Tā búdàn huì shuō Hànyǔ, érqiě xiě Hànzì yě hěn hǎokàn.', vi: 'Cô ấy không những biết nói tiếng Hán mà viết chữ Hán cũng rất đẹp.', blank_target: '不但', tokens: ['她', '不但', '会说', '汉语', '，', '而且', '写', '汉字', '也很', '好看', '。'] }
    ]
  },
  {
    code: 'HSK3-G10',
    pattern: '只要……，就……',
    title: 'Câu điều kiện đủ 只要……就……',
    hsk_level: 3,
    lesson: 19,
    explanation_vi: 'Nhấn mạnh điều kiện cần thiết tối thiểu: Chỉ cần đáp ứng điều kiện A thì nhất định đạt được kết quả B.',
    usage_note: 'Phân biệt với 只有……才…… (chỉ có... mới... - điều kiện duy nhất).',
    examples: [
      { zh: '只要每天坚持练习，汉语水平就会提高。', pinyin: 'Zhǐyào měitiān jiānchí liànxí, Hànyǔ shuǐpíng jiù huì tígāo.', vi: 'Chỉ cần kiên trì luyện tập mỗi ngày, trình độ tiếng Hán sẽ nâng cao.', blank_target: '只要', tokens: ['只要', '每天', '坚持', '练习', '，', '汉语', '水平', '就会', '提高', '。'] },
      { zh: '只要认真检查，就不会写错字。', pinyin: 'Zhǐyào rènzhēn jiǎnchá, jiù bú huì xiěcuò zì.', vi: 'Chỉ cần kiểm tra cẩn thận thì sẽ không viết sai chữ.', blank_target: '只要', tokens: ['只要', '认真', '检查', '，', '就', '不会', '写错字', '。'] }
    ]
  }
];

const HSK3_DICTATION = [
  { hsk_level: 3, lesson: 1, topic: 'Cuối tuần', hanzi: '这个周末你打算跟朋友去哪儿旅游？', pinyin: 'Zhège zhōumò nǐ dǎsuàn gēn péngyou qù nǎr lǚyóu?', meaning_vi: 'Cuối tuần này bạn định đi đâu du lịch cùng bạn bè?' },
  { hsk_level: 3, lesson: 1, topic: 'Chỉ đường', hanzi: '从这儿一直往前走十分钟就是图书馆。', pinyin: 'Cóng zhèr yìzhí wǎng qián zǒu shí fēnzhōng jiù shì túshūguǎn.', meaning_vi: 'Từ đây đi thẳng về phía trước 10 phút là tới thư viện.' },
  { hsk_level: 3, lesson: 2, topic: 'Chuyển nhà', hanzi: '下个月我要搬家了，因为新房子离公司更近。', pinyin: 'Xià gè yuè wǒ yào bānjiā le, yīnwèi xīn fángzi lí gōngsī gèng jìn.', meaning_vi: 'Tháng sau tôi sắp chuyển nhà rồi, vì nhà mới gần công ty hơn.' },
  { hsk_level: 3, lesson: 2, topic: 'Học ngoại ngữ', hanzi: '学好一门外语真不容易，需要每天复习。', pinyin: 'Xuéhǎo yì mén wàiyǔ zhēn bù róngyì, xūyào měitiān fùxí.', meaning_vi: 'Học giỏi một ngoại ngữ thật không dễ, cần ôn tập mỗi ngày.' },
  { hsk_level: 3, lesson: 3, topic: 'Lựa chọn', hanzi: '今天天气太热了，我只想喝点儿冷饮料。', pinyin: 'Jīntiān tiānqì tài rè le, wǒ zhǐ xiǎng hē diǎnr lěng yǐnliào.', meaning_vi: 'Hôm nay thời tiết nóng quá, tôi chỉ muốn uống chút đồ uống lạnh.' },
  { hsk_level: 3, lesson: 3, topic: 'Tiện lợi', hanzi: '坐地铁上班不仅舒服，而且非常方便。', pinyin: 'Zuò dìtiě shàngbān bùjǐn shūfu, érqiě fēicháng fāngbiàn.', meaning_vi: 'Đi tàu điện ngầm đi làm không chỉ thoải mái mà còn rất tiện lợi.' },
  { hsk_level: 3, lesson: 4, topic: 'Thi đấu', hanzi: '他工作一直很认真，这次比赛一定能拿第一。', pinyin: 'Tā gōngzuò yìzhí hěn rènzhēn, zhè cì bǐsài yídìng néng ná dì-yī.', meaning_vi: 'Cậu ấy làm việc luôn nghiêm túc, cuộc thi lần này chắc chắn giành hạng nhất.' },
  { hsk_level: 3, lesson: 4, topic: 'Chụp ảnh', hanzi: '这些风景照片是你去年去中国旅游时拍的吗？', pinyin: 'Zhèxiē fēngjǐng zhàopiàn shì nǐ qùnián qù Zhōngguó lǚyóu shí pāi de ma?', meaning_vi: 'Những bức ảnh phong cảnh này là bạn chụp khi đi du lịch Trung Quốc năm ngoái à?' },
  { hsk_level: 3, lesson: 5, topic: 'Bị ốm', hanzi: '妹妹突然发烧了，妈妈在家照顾她。', pinyin: 'Mèimei tūrán fāshāo le, māma zài jiā zhàogù tā.', meaning_vi: 'Em gái đột nhiên bị sốt rồi, mẹ ở nhà chăm sóc em ấy.' },
  { hsk_level: 3, lesson: 5, topic: 'Rèn luyện', hanzi: '为了身体健康，爷爷每天早上坚持锻炼。', pinyin: 'Wèile shēntǐ jiànkāng, yéye měitiān zǎoshang jiānchí duànliàn.', meaning_vi: 'Vì sức khỏe, ông nội mỗi sáng đều kiên trì tập luyện.' },
  { hsk_level: 3, lesson: 6, topic: 'Câu chữ 把', hanzi: '请你把桌上的报纸和眼镜拿过来给我。', pinyin: 'Qǐng nǐ bǎ zhuō shàng de bàozhǐ hé yǎnjìng ná guòlái gěi wǒ.', meaning_vi: 'Làm ơn mang tờ báo và cặp kính trên bàn lại đây cho tôi.' },
  { hsk_level: 3, lesson: 7, topic: 'Sở thích', hanzi: '我和我的同事们都对中国历史文化很感兴趣。', pinyin: 'Wǒ hé wǒ de tóngshìmen dōu duì Zhōngguó lìshǐ wénhuà hěn gǎn xìngqù.', meaning_vi: 'Tôi và các đồng nghiệp đều rất hứng thú với lịch sử văn hóa Trung Quốc.' },
  { hsk_level: 3, lesson: 8, topic: 'Thay đổi', hanzi: '最近几年，这座城市的环境变化特别大。', pinyin: 'Zuìjìn jǐ nián, zhè zuò chéngshì de huánjìng biànhuà tèbié dà.', meaning_vi: 'Mấy năm gần đây, môi trường của thành phố này thay đổi đặc biệt lớn.' },
  { hsk_level: 3, lesson: 8, topic: 'Yên tĩnh', hanzi: '图书室里面很安静，大家都在认真地看书。', pinyin: 'Túshūshì lǐmiàn hěn ānjìng, dàjiā dōu zài rènzhēn de kànshū.', meaning_vi: 'Bên trong phòng đọc rất yên tĩnh, mọi người đều đang chăm chú đọc sách.' },
  { hsk_level: 3, lesson: 9, topic: 'Nâng cao', hanzi: '只要坚持多听多说，你的汉语水平就会越来越高。', pinyin: 'Zhǐyào jiānchí duō tīng duō shuō, nǐ de Hànyǔ shuǐpíng jiù huì yuèláiyuè gāo.', meaning_vi: 'Chỉ cần kiên trì nghe nhiều nói nhiều, trình độ tiếng Hán của bạn sẽ ngày càng cao.' },
  { hsk_level: 3, lesson: 9, topic: 'Thói quen', hanzi: '我已经习惯每天晚上睡前听十分钟中文新闻了。', pinyin: 'Wǒ yǐjīng xíguàn měitiān wǎnshang shuì qián tīng shí fēnzhōng Zhōngwén xīnwén le.', meaning_vi: 'Tôi đã quen với việc mỗi tối trước khi ngủ nghe 10 phút tin tức tiếng Trung rồi.' },
  { hsk_level: 3, lesson: 10, topic: 'Giải quyết', hanzi: '别着急，我们大家一起想办法解决这个问题。', pinyin: 'Bié zháojí, wǒmen dàjiā yìqǐ xiǎng bànfǎ jiějué zhège wèntí.', meaning_vi: 'Đừng lo lắng, mọi người chúng ta cùng nghĩ cách giải quyết vấn đề này.' },
  { hsk_level: 3, lesson: 10, topic: 'Quyết định', hanzi: '虽然考试很难，但是我决定明年再参加一次。', pinyin: 'Suīrán kǎoshì hěn nán, dànshì wǒ juédìng míngnián zài cānjiā yí cì.', meaning_vi: 'Tuy kỳ thi rất khó nhưng tôi quyết định năm sau tham gia lại một lần nữa.' },
  { hsk_level: 3, lesson: 10, topic: 'Luyện tập', hanzi: '不要害怕说错，声音大一点儿，多练习就会明白。', pinyin: 'Búyào hàipà shuōcuò, shēngyīn dà yìdiǎnr, duō liànxí jiù huì míngbai.', meaning_vi: 'Đừng sợ nói sai, nói to lên một chút, luyện tập nhiều rồi sẽ hiểu.' },
  { hsk_level: 3, lesson: 10, topic: 'Du học', hanzi: '出国以前要先把护照和行李箱仔细检查一遍。', pinyin: 'Chūguó yǐqián yào xiān bǎ hùzhào hé xínglixiāng zǐxì jiǎnchá yí biàn.', meaning_vi: 'Trước khi ra nước ngoài phải kiểm tra kỹ hộ chiếu và vali hành lý một lượt trước.' },
];

module.exports = {
  vocab: HSK3_VOCAB,
  grammar: HSK3_GRAMMAR,
  dictation: HSK3_DICTATION,
};
