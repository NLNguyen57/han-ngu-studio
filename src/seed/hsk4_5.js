// Giáo trình chuẩn HSK 4 & HSK 5 - Từ vựng, Ngữ pháp & Câu Dictation

const HSK4_VOCAB = [
  // Bài 1-3
  { hanzi: '法律', pinyin: 'fǎlǜ', meaning_vi: 'pháp luật', pos: 'danh từ', hsk_level: 4, lesson: 1, example_zh: '每个人都应该遵守国家法律。', example_pinyin: 'Měi gè rén dōu yīnggāi zūnshǒu guójiā fǎlǜ.', example_vi: 'Mỗi người đều nên tuân thủ pháp luật quốc gia.' },
  { hanzi: '性格', pinyin: 'xìnggé', meaning_vi: 'tính cách', pos: 'danh từ', hsk_level: 4, lesson: 1, example_zh: '他们俩的性格虽然不同，却是好朋友。', example_pinyin: 'Tāmen liǎ de xìnggé suīrán bùtóng, què shì hǎo péngyou.', example_vi: 'Tính cách hai người họ tuy khác nhau nhưng lại là bạn thân.' },
  { hanzi: '幽默', pinyin: 'yōumò', meaning_vi: 'hài hước', pos: 'tính từ', hsk_level: 4, lesson: 1, example_zh: '王老师讲话非常幽默，同学们都喜欢他。', example_pinyin: 'Wáng lǎoshī jiǎnghuà fēicháng yōumò, tóngxuémen dōu xǐhuan tā.', example_vi: 'Thầy Vương nói chuyện rất hài hước, các bạn học đều quý thầy.' },
  { hanzi: '经验', pinyin: 'jīngyàn', meaning_vi: 'kinh nghiệm', pos: 'danh từ', hsk_level: 4, lesson: 2, example_zh: '他在教育行业工作了十年，经验非常丰富。', example_pinyin: 'Tā zài jiàoyù hángyè gōngzuò le shí nián, jīngyàn fēicháng fēngfù.', example_vi: 'Anh ấy làm trong ngành giáo dục mười năm, kinh nghiệm rất phong phú.' },
  { hanzi: '丰富', pinyin: 'fēngfù', meaning_vi: 'phong phú, dồi dào', pos: 'tính từ/động từ', hsk_level: 4, lesson: 2, example_zh: '阅读可以丰富我们的知识。', example_pinyin: 'Yuèdú kěyǐ fēngfù wǒmen de zhīshi.', example_vi: 'Đọc sách có thể làm phong phú kiến thức của chúng ta.' },
  { hanzi: '责任', pinyin: 'zérèn', meaning_vi: 'trách nhiệm', pos: 'danh từ', hsk_level: 4, lesson: 2, example_zh: '这是一个很有责任心的年轻人。', example_pinyin: 'Zhè shì yí gè hěn yǒu zérènxīn de niánqīngrén.', example_vi: 'Đây là một người trẻ rất có tinh thần trách nhiệm.' },
  { hanzi: '招聘', pinyin: 'zhāopìn', meaning_vi: 'tuyển dụng', pos: 'động từ', hsk_level: 4, lesson: 3, example_zh: '这家跨国公司正在招聘汉语翻译。', example_pinyin: 'Zhè jiā kuàguó gōngsī zhèngzài zhāopìn Hànyǔ fānyì.', example_vi: 'Công ty đa quốc gia này đang tuyển phiên dịch tiếng Hán.' },
  { hanzi: '面试', pinyin: 'miànshì', meaning_vi: 'phỏng vấn', pos: 'động từ/danh từ', hsk_level: 4, lesson: 3, example_zh: '明天上午我有一场重要的面试。', example_pinyin: 'Míngtiān shàngwǔ wǒ yǒu yì chǎng zhòngyào de miànshì.', example_vi: 'Sáng mai tôi có một buổi phỏng vấn quan trọng.' },
  { hanzi: '能力', pinyin: 'nénglì', meaning_vi: 'năng lực, khả năng', pos: 'danh từ', hsk_level: 4, lesson: 3, example_zh: '除了学历，公司更看重实际工作能力。', example_pinyin: 'Chúle xuélì, gōngsī gèng kànzhòng shíjì gōngzuò nénglì.', example_vi: 'Ngoài bằng cấp, công ty coi trọng năng lực làm việc thực tế hơn.' },
  // Bài 4-6
  { hanzi: '诚实', pinyin: 'chéngshí', meaning_vi: 'trung thực, thật thà', pos: 'tính từ', hsk_level: 4, lesson: 4, example_zh: '无论发生什么事，都要诚实面对。', example_pinyin: 'Wúlùn fāshēng shénme shì, dōu yào chéngshí miànduì.', example_vi: 'Dù xảy ra chuyện gì cũng phải đối mặt một cách trung thực.' },
  { hanzi: '鼓励', pinyin: 'gǔlì', meaning_vi: 'khích lệ, động viên', pos: 'động từ/danh từ', hsk_level: 4, lesson: 4, example_zh: '父母的鼓励给了我很大的勇气。', example_pinyin: 'Fùmǔ de gǔlì gěi le wǒ hěn dà de yǒngqì.', example_vi: 'Sự động viên của bố mẹ đã tiếp thêm cho tôi rất nhiều dũng khí.' },
  { hanzi: '骄傲', pinyin: 'jiāo’ào', meaning_vi: 'tự hào; kiêu ngạo', pos: 'tính từ', hsk_level: 4, lesson: 4, example_zh: '取得好成绩时千万不要骄傲。', example_pinyin: 'Qǔdé hǎo chéngjì shí qiānwàn búyào jiāo’ào.', example_vi: 'Khi đạt thành tích tốt tuyệt đối đừng kiêu ngạo.' },
  { hanzi: '压力', pinyin: 'yālì', meaning_vi: 'áp lực', pos: 'danh từ', hsk_level: 4, lesson: 5, example_zh: '适当运动能帮我们减轻工作压力。', example_pinyin: 'Shìdàng yùndòng néng bāng wǒmen jiǎnqīng gōngzuò yālì.', example_vi: 'Vận động hợp lý giúp chúng ta giảm bớt áp lực công việc.' },
  { hanzi: '养成', pinyin: 'yǎngchéng', meaning_vi: 'hình thành, rèn luyện (thói quen)', pos: 'động từ', hsk_level: 4, lesson: 5, example_zh: '我们要养成每天阅读的好习惯。', example_pinyin: 'Wǒmen yào yǎngchéng měitiān yuèdú de hǎo xíguàn.', example_vi: 'Chúng ta cần hình thành thói quen đọc sách mỗi ngày.' },
  { hanzi: '垃圾', pinyin: 'lājī', meaning_vi: 'rác thải', pos: 'danh từ', hsk_level: 4, lesson: 6, example_zh: '请大家做好垃圾分类，保护环境。', example_pinyin: 'Qǐng dàjiā zuòhǎo lājī fēnlèi, bǎohù huánjìng.', example_vi: 'Mọi người hãy phân loại rác tốt để bảo vệ môi trường.' },
  { hanzi: '塑料袋', pinyin: 'sùliàodài', meaning_vi: 'túi ni-lông', pos: 'danh từ', hsk_level: 4, lesson: 6, example_zh: '去超市买东西时尽量少用塑料袋。', example_pinyin: 'Qù chāoshì mǎi dōngxi shí jǐnliàng shǎo yòng sùliàodài.', example_vi: 'Khi đi siêu thị mua đồ cố gắng hạn chế dùng túi ni-lông.' },
  { hanzi: '节约', pinyin: 'jiéyuē', meaning_vi: 'tiết kiệm', pos: 'động từ', hsk_level: 4, lesson: 6, example_zh: '节约用水用电是每个人的义务。', example_pinyin: 'Jiéyuē yòng shuǐ yòng diàn shì měi gè rén de yìwù.', example_vi: 'Tiết kiệm điện nước là nghĩa vụ của mỗi người.' },
  // Bài 7-10
  { hanzi: '坚持', pinyin: 'jiānchí', meaning_vi: 'kiên trì', pos: 'động từ', hsk_level: 4, lesson: 7, example_zh: '只要坚持下去，梦想一定会实现。', example_pinyin: 'Zhǐyào jiānchí xiàqù, mèngxiǎng yídìng huì shíxiàn.', example_vi: 'Chỉ cần kiên trì tiếp tục, ước mơ nhất định sẽ thành hiện thực.' },
  { hanzi: '放弃', pinyin: 'fàngqì', meaning_vi: 'từ bỏ, bỏ cuộc', pos: 'động từ', hsk_level: 4, lesson: 7, example_zh: '遇到一点儿困难就放弃太可惜了。', example_pinyin: 'Yùdào yìdiǎnr kùnnan jiù fàngqì tài kěxī le.', example_vi: 'Gặp chút khó khăn đã bỏ cuộc thì đáng tiếc quá.' },
  { hanzi: '成功', pinyin: 'chénggōng', meaning_vi: 'thành công', pos: 'động từ/danh từ', hsk_level: 4, lesson: 7, example_zh: '成功往往属于有准备的人。', example_pinyin: 'Chénggōng wǎngwǎng shǔyú yǒu zhǔnbèi de rén.', example_vi: 'Thành công thường thuộc về những người có sự chuẩn bị.' },
  { hanzi: '失败', pinyin: 'shībài', meaning_vi: 'thất bại', pos: 'động từ/danh từ', hsk_level: 4, lesson: 7, example_zh: '不要怕失败，失败是成功之母。', example_pinyin: 'Búyào pà shībài, shībài shì chénggōng zhī mǔ.', example_vi: 'Đừng sợ thất bại, thất bại là mẹ thành công.' },
  { hanzi: '沟通', pinyin: 'gōutōng', meaning_vi: 'giao tiếp, trao đổi', pos: 'động từ', hsk_level: 4, lesson: 8, example_zh: '良好的沟通能减少很多误会。', example_pinyin: 'Liánghǎo de gōutōng néng jiǎnshǎo hěn duō wùhuì.', example_vi: 'Giao tiếp tốt có thể giảm bớt rất nhiều hiểu lầm.' },
  { hanzi: '尊重', pinyin: 'zūnzhòng', meaning_vi: 'tôn trọng', pos: 'động từ', hsk_level: 4, lesson: 8, example_zh: '相互尊重是友谊的基础。', example_pinyin: 'Xiānghù zūnzhòng shì yǒuyì de jīchǔ.', example_vi: 'Tôn trọng lẫn nhau là nền tảng của tình bạn.' },
  { hanzi: '理解', pinyin: 'lǐjiě', meaning_vi: 'thấu hiểu, lý giải', pos: 'động từ', hsk_level: 4, lesson: 8, example_zh: '多站在别人的角度想问题，就能互相理解。', example_pinyin: 'Duō zhàn zài biérén de jiǎodù xiǎng wèntí, jiù néng hùxiāng lǐjiě.', example_vi: 'Đứng ở góc độ người khác suy nghĩ nhiều hơn thì sẽ thấu hiểu lẫn nhau.' },
  { hanzi: '效率', pinyin: 'xiàolǜ', meaning_vi: 'hiệu suất, hiệu quả', pos: 'danh từ', hsk_level: 4, lesson: 9, example_zh: '制定学习计划能提高复习效率。', example_pinyin: 'Zhìdìng xuéxí jìhuà néng tígāo fùxí xiàolǜ.', example_vi: 'Lập kế hoạch học tập có thể nâng cao hiệu suất ôn tập.' },
  { hanzi: '计划', pinyin: 'jìhuà', meaning_vi: 'kế hoạch, dự định', pos: 'danh từ/động từ', hsk_level: 4, lesson: 9, example_zh: '你对今年的假期有什么计划？', example_pinyin: 'Nǐ duì jīnnián de jiàqī yǒu shénme jìhuà?', example_vi: 'Bạn có kế hoạch gì cho kỳ nghỉ năm nay?' },
  { hanzi: '积累', pinyin: 'jīlěi', meaning_vi: 'tích lũy', pos: 'động từ', hsk_level: 4, lesson: 9, example_zh: '词汇量需要通过每天阅读来积累。', example_pinyin: 'Cíhuìliàng xūyào tōngguò měitiān yuèdú lái jīlěi.', example_vi: 'Vốn từ vựng cần tích lũy thông qua việc đọc hàng ngày.' },
  { hanzi: '科技', pinyin: 'kējì', meaning_vi: 'khoa học công nghệ', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '现代科技改变了人们的联系方式。', example_pinyin: 'Xiàndài kējì gǎibiàn le rénmen de liánxì fāngshì.', example_vi: 'Công nghệ hiện đại đã thay đổi cách thức liên lạc của mọi người.' },
  { hanzi: '发展', pinyin: 'fāzhǎn', meaning_vi: 'phát triển', pos: 'động từ/danh từ', hsk_level: 4, lesson: 10, example_zh: '互联网的快速发展给生活带来了便利。', example_pinyin: 'Hùliánwǎng de kuàisù fāzhǎn gěi shēnghuó dàilái le biànlì.', example_vi: 'Sự phát triển nhanh chóng của Internet mang lại sự tiện lợi cho cuộc sống.' },
  { hanzi: '互联网', pinyin: 'hùliánwǎng', meaning_vi: 'mạng Internet', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '现在人们经常在互联网上学习课程。', example_pinyin: 'Xiànzài rénmen jīngcháng zài hùliánwǎng shàng xuéxí kèchéng.', example_vi: 'Hiện nay mọi người thường học các khóa học trên Internet.' },
  { hanzi: '保护', pinyin: 'bǎohù', meaning_vi: 'bảo vệ', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '保护自然环境是全球共同的课题。', example_pinyin: 'Bǎohù zìrán huánjìng shì quánqiú gòngtóng de kètí.', example_vi: 'Bảo vệ môi trường tự nhiên là đề tài chung của toàn cầu.' },
  { hanzi: '社会', pinyin: 'shèhuì', meaning_vi: 'xã hội', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '大学毕业后，我们要独立面对社会。', example_pinyin: 'Dàxué bìyè hòu, wǒmen yào dúlì miànduì shèhuì.', example_vi: 'Sau khi tốt nghiệp đại học, chúng ta phải tự lập đối mặt với xã hội.' },
  { hanzi: '经济', pinyin: 'jīngjì', meaning_vi: 'kinh tế', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '近几年当地经济发展得很快。', example_pinyin: 'Jìn jǐ nián dāngdì jīngjì fāzhǎn de hěn kuài.', example_vi: 'Mấy năm gần đây kinh tế địa phương phát triển rất nhanh.' },
  { hanzi: '教育', pinyin: 'jiàoyù', meaning_vi: 'giáo dục', pos: 'danh từ/động từ', hsk_level: 4, lesson: 10, example_zh: '每个家庭都非常重视孩子的教育。', example_pinyin: 'Měi gè jiātíng dōu fēicháng zhòngshì háizi de jiàoyù.', example_vi: 'Mỗi gia đình đều vô cùng coi trọng việc giáo dục con cái.' },
  { hanzi: '阅读', pinyin: 'yuèdú', meaning_vi: 'đọc hiểu, đọc sách', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '广泛阅读能拓宽我们的视野。', example_pinyin: 'Guǎngfàn yuèdú néng tuòkuān wǒmen de shìyě.', example_vi: 'Đọc rộng có thể mở mang tầm nhìn của chúng ta.' },
  { hanzi: '表达', pinyin: 'biǎodá', meaning_vi: 'biểu đạt, diễn đạt', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '请用中文清楚地表达你的观点。', example_pinyin: 'Qǐng yòng Zhōngwén qīngchu de biǎodá nǐ de guāndiǎn.', example_vi: 'Hãy dùng tiếng Trung diễn đạt rõ ràng quan điểm của bạn.' },
  { hanzi: '联系', pinyin: 'liánxì', meaning_vi: 'liên hệ, liên lạc', pos: 'động từ/danh từ', hsk_level: 4, lesson: 10, example_zh: '无论走到哪里，我们都要保持联系。', example_pinyin: 'Wúlùn zǒudào nǎlǐ, wǒmen dōu yào bǎochí liánxì.', example_vi: 'Dù đi đến đâu, chúng ta cũng phải giữ liên lạc.' },
  { hanzi: '仔细', pinyin: 'zǐxì', meaning_vi: 'cẩn thận, tỉ mỉ', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '做听写练习时要仔细听每个声调。', example_pinyin: 'Zuò tīngxiě liànxí shí yào zǐxì tīng měi gè shēngdiào.', example_vi: 'Khi làm bài tập nghe chép phải nghe kỹ từng thanh điệu.' },
  { hanzi: '标准', pinyin: 'biāozhǔn', meaning_vi: 'tiêu chuẩn, chuẩn mực', pos: 'danh từ/tính từ', hsk_level: 4, lesson: 10, example_zh: '她的普通话说得非常标准。', example_pinyin: 'Tā de Pǔtōnghuà shuō de fēicháng biāozhǔn.', example_vi: 'Tiếng phổ thông của cô ấy nói rất chuẩn.' },
  { hanzi: '流利', pinyin: 'liúlì', meaning_vi: 'lưu loát, trôi chảy', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '经过一年努力，他能流利地用中文交流了。', example_pinyin: 'Jīngguò yì nián nǔlì, tā néng liúlì de yòng Zhōngwén jiāoliú le.', example_vi: 'Sau một năm nỗ lực, anh ấy có thể giao tiếp lưu loát bằng tiếng Trung.' },
  { hanzi: '交流', pinyin: 'jiāoliú', meaning_vi: 'giao lưu, trao đổi', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '多跟母语者交流能很快提高语感。', example_pinyin: 'Duō gēn mǔyǔzhě jiāoliú néng hěn kuài tígāo yǔgǎn.', example_vi: 'Giao lưu nhiều với người bản xứ có thể nhanh chóng nâng cao cảm ngữ.' },
  { hanzi: '安排', pinyin: 'ānpái', meaning_vi: 'sắp xếp, bố trí', pos: 'động từ/danh từ', hsk_level: 4, lesson: 10, example_zh: '请合理安排工作和休息的时间。', example_pinyin: 'Qǐng hélǐ ānpái gōngzuò hé xiūxi de shíjiān.', example_vi: 'Hãy sắp xếp hợp lý thời gian làm việc và nghỉ ngơi.' },
  { hanzi: '印象', pinyin: 'yìnxiàng', meaning_vi: 'ấn tượng', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '杭州的西湖给我留下了深刻的印象。', example_pinyin: 'Hángzhōu de Xīhú gěi wǒ liúxià le shēnkè de yìnxiàng.', example_vi: 'Tây Hồ ở Hàng Châu đã để lại cho tôi ấn tượng sâu sắc.' },
  { hanzi: '勇敢', pinyin: 'yǒnggǎn', meaning_vi: 'dũng cảm', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '学习语言要勇敢开口，不要怕犯错。', example_pinyin: 'Xuéxí yǔyán yào yǒnggǎn kāikǒu, búyào pà fàncuò.', example_vi: 'Học ngoại ngữ phải dũng cảm mở miệng, đừng sợ mắc lỗi.' },
  { hanzi: '严格', pinyin: 'yángé', meaning_vi: 'nghiêm khắc, nghiêm ngặt', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '老师对我们的发音要求非常严格。', example_pinyin: 'Lǎoshī duì wǒmen de fāyīn yāoqiú fēicháng yángé.', example_vi: 'Giáo viên yêu cầu rất khắt khe đối với phát âm của chúng tôi.' },
  { hanzi: '自然', pinyin: 'zìrán', meaning_vi: 'tự nhiên, thiên nhiên', pos: 'tính từ/danh từ', hsk_level: 4, lesson: 10, example_zh: '多听录音能让你说话的语调更自然。', example_pinyin: 'Duō tīng lùyīn néng ràng nǐ shuōhuà de yǔdiào gèng zìrán.', example_vi: 'Nghe nhiều ghi âm giúp ngữ điệu nói chuyện của bạn tự nhiên hơn.' },
  { hanzi: '丰富', pinyin: 'fēngfù', meaning_vi: 'phong phú', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '这本书的内容十分丰富。', example_pinyin: 'Zhè běn shū de nèiróng shífēn fēngfù.', example_vi: 'Nội dung cuốn sách này vô cùng phong phú.' },
  { hanzi: '支持', pinyin: 'zhīchí', meaning_vi: 'ủng hộ, hỗ trợ', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '无论我做什么决定，家人都支持我。', example_pinyin: 'Wúlùn wǒ zuò shénme juédìng, jiārén dōu zhīchí wǒ.', example_vi: 'Bất kể tôi đưa ra quyết định gì, người nhà đều ủng hộ tôi.' },
  { hanzi: '感动', pinyin: 'gǎndòng', meaning_vi: 'cảm động', pos: 'động từ/tính từ', hsk_level: 4, lesson: 10, example_zh: '看了这部电影，观众们都非常感动。', example_pinyin: 'Kàn le zhè bù diànyǐng, guānzhòngmen dōu fēicháng gǎndòng.', example_vi: 'Xem xong bộ phim này, khán giả đều vô cùng cảm động.' },
  { hanzi: '肯定', pinyin: 'kěndìng', meaning_vi: 'khẳng định, chắc chắn', pos: 'phó từ/động từ', hsk_level: 4, lesson: 10, example_zh: '只要努力付出，将来肯定会有收获。', example_pinyin: 'Zhǐyào nǔlì fùchū, jiānglái kěndìng huì yǒu shōuhuò.', example_vi: 'Chỉ cần nỗ lực bỏ ra công sức, tương lai chắc chắn sẽ có thành quả.' },
  { hanzi: '适合', pinyin: 'shìhé', meaning_vi: 'phù hợp, thích hợp', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '间隔重复是一种很适合背单词的方法。', example_pinyin: 'Jiàngé chóngfù shì yì zhǒng hěn shìhé bèi dāncí de fāngfǎ.', example_vi: 'Lặp lại ngắt quãng là một phương pháp rất thích hợp để học thuộc từ vựng.' },
  { hanzi: '方法', pinyin: 'fāngfǎ', meaning_vi: 'phương pháp', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '找到适合自己的学习方法非常重要。', example_pinyin: 'Zhǎodào shìhé zìjǐ de xuéxí fāngfǎ fēicháng zhòngyào.', example_vi: 'Tìm được phương pháp học phù hợp với bản thân rất quan trọng.' },
  { hanzi: '文章', pinyin: 'wénzhāng', meaning_vi: 'bài viết, bài báo', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '读懂一篇中文文章给我很大的成就感。', example_pinyin: 'Dúdǒng yì piān Zhōngwén wénzhāng gěi wǒ hěn dà de chéngjiùgǎn.', example_vi: 'Đọc hiểu một bài viết tiếng Trung mang lại cho tôi cảm giác thành tựu rất lớn.' },
  { hanzi: '内容', pinyin: 'nèiróng', meaning_vi: 'nội dung', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '这篇文章的主要内容是关于绿色环保。', example_pinyin: 'Zhè piān wénzhāng de zhǔyào nèiróng shì guānyú lǜsè huánbǎo.', example_vi: 'Nội dung chính của bài viết này là về bảo vệ môi trường xanh.' },
  { hanzi: '获得', pinyin: 'huòdé', meaning_vi: 'đạt được, giành được', pos: 'động từ', hsk_level: 4, lesson: 10, example_zh: '他因为表现优秀获得了奖学金。', example_pinyin: 'Tā yīnwèi biǎoxiàn yōuxiù huòdé le jiǎngxuéjīn.', example_vi: 'Cậu ấy đã giành được học bổng nhờ thành tích xuất sắc.' },
  { hanzi: '态度', pinyin: 'tàidu', meaning_vi: 'thái độ', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '积极的态度能帮你克服学习中的困难。', example_pinyin: 'Jījí de tàidu néng bāng nǐ kèfú xuéxí zhōng de kùnnan.', example_vi: 'Thái độ tích cực có thể giúp bạn khắc phục khó khăn trong học tập.' },
  { hanzi: '积极', pinyin: 'jījí', meaning_vi: 'tích cực', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '上课时要积极回答老师的问题。', example_pinyin: 'Shàngkè shí yào jījí huídá lǎoshī de wèntí.', example_vi: 'Khi lên lớp cần tích cực trả lời câu hỏi của giáo viên.' },
  { hanzi: '过程', pinyin: 'guòchéng', meaning_vi: 'quá trình', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '在学习过程中，记住坚持比速度更重要。', example_pinyin: 'Zài xuéxí guòchéng zhōng, jìzhù jiānchí bǐ sùdù gèng zhòngyào.', example_vi: 'Trong quá trình học tập, hãy nhớ kiên trì quan trọng hơn tốc độ.' },
  { hanzi: '效果', pinyin: 'xiàoguǒ', meaning_vi: 'hiệu quả', pos: 'danh từ', hsk_level: 4, lesson: 10, example_zh: '每天听写十个句子，一个月后效果非常明显。', example_pinyin: 'Měitiān tīngxiě shí gè jùzi, yí gè yuè hòu xiàoguǒ fēicháng míngxiǎn.', example_vi: 'Mỗi ngày nghe chép 10 câu, sau một tháng hiệu quả vô cùng rõ rệt.' },
  { hanzi: '明显', pinyin: 'míngxiǎn', meaning_vi: 'rõ rệt, rõ ràng', pos: 'tính từ', hsk_level: 4, lesson: 10, example_zh: '他的口语进步非常明显。', example_pinyin: 'Tā de kǒuyǔ jìnbù fēicháng míngxiǎn.', example_vi: 'Khẩu ngữ của anh ấy tiến bộ rất rõ rệt.' },
];

const HSK5_VOCAB = [
  // Bài 1-4
  { hanzi: '珍惜', pinyin: 'zhēnxī', meaning_vi: 'trân trọng, quý trọng', pos: 'động từ', hsk_level: 5, lesson: 1, example_zh: '我们要珍惜眼前的美好时光。', example_pinyin: 'Wǒmen yào zhēnxī yǎnqián de měihǎo shíguāng.', example_vi: 'Chúng ta cần trân trọng khoảng thời gian tươi đẹp trước mắt.' },
  { hanzi: '记忆', pinyin: 'jìyì', meaning_vi: 'ký ức, trí nhớ', pos: 'danh từ/động từ', hsk_level: 5, lesson: 1, example_zh: '童年时期在乡下的生活让我记忆深刻。', example_pinyin: 'Tóngnián shíqī zài xiāngxia de shēnghuó ràng wǒ jìyì shēnkè.', example_vi: 'Cuộc sống thời thơ ấu ở quê khiến tôi nhớ sâu sắc.' },
  { hanzi: '启发', pinyin: 'qǐfā', meaning_vi: 'gợi mở, truyền cảm hứng', pos: 'động từ/danh từ', hsk_level: 5, lesson: 2, example_zh: '教授的这番话给了我很大的启发。', example_pinyin: 'Jiàoshòu de zhè fān huà gěi le wǒ hěn dà de qǐfā.', example_vi: 'Lời nói này của giáo sư đã truyền cho tôi nguồn cảm hứng lớn.' },
  { hanzi: '观察', pinyin: 'guānchá', meaning_vi: 'quan sát', pos: 'động từ', hsk_level: 5, lesson: 2, example_zh: '仔细观察生活细节，写作就会更有灵气。', example_pinyin: 'Zǐxì guānchá shēnghuó xìjié, xiězuò jiù huì gèng yǒu língqì.', example_vi: 'Quan sát kỹ chi tiết cuộc sống, viết văn sẽ có hồn hơn.' },
  { hanzi: '思考', pinyin: 'sīkǎo', meaning_vi: 'suy ngẫm, tư duy', pos: 'động từ', hsk_level: 5, lesson: 2, example_zh: '独立思考能力对大学学习至关重要。', example_pinyin: 'Dúlì sīkǎo nénglì duì dàxué xuéxí zhìguān zhòngyào.', example_vi: 'Năng lực tư duy độc lập cực kỳ quan trọng đối với việc học đại học.' },
  { hanzi: '趋势', pinyin: 'qūshì', meaning_vi: 'xu hướng, xu thế', pos: 'danh từ', hsk_level: 5, lesson: 3, example_zh: '人工智能与教育结合是未来的发展趋势。', example_pinyin: 'Réngōng zhìnéng yǔ jiàoyù jiéhé shì wèilái de fāzhǎn qūshì.', example_vi: 'Kết hợp trí tuệ nhân tạo và giáo dục là xu hướng phát triển tương lai.' },
  { hanzi: '效率', pinyin: 'xiàolǜ', meaning_vi: 'hiệu suất', pos: 'danh từ', hsk_level: 5, lesson: 3, example_zh: '善用工具能显著提升工作与学习效率。', example_pinyin: 'Shànyòng gōngjù néng xiǎnzhù tíshēng gōngzuò yǔ xuéxí xiàolǜ.', example_vi: 'Khéo dùng công cụ có thể nâng cao đáng kể hiệu suất làm việc và học tập.' },
  { hanzi: '缓解', pinyin: 'huǎnjiě', meaning_vi: 'xoa dịu, làm giảm bớt', pos: 'động từ', hsk_level: 5, lesson: 4, example_zh: '听轻音乐有助于缓解紧张情绪。', example_pinyin: 'Tīng qīng yīnyuè yǒuzhùyú huǎnjiě jǐnzhāng qíngxù.', example_vi: 'Nghe nhạc nhẹ giúp xoa dịu tâm trạng căng thẳng.' },
  { hanzi: '平衡', pinyin: 'pínghéng', meaning_vi: 'cân bằng', pos: 'danh từ/động từ', hsk_level: 5, lesson: 4, example_zh: '如何在事业和家庭之间保持平衡是一门艺术。', example_pinyin: 'Rúhé zài shìyè hé jiātíng zhījiān bǎochí pínghéng shì yì mén yìshù.', example_vi: 'Làm sao giữ cân bằng giữa sự nghiệp và gia đình là một nghệ thuật.' },
  // Bài 5-8
  { hanzi: '吸收', pinyin: 'xīshōu', meaning_vi: 'hấp thụ, tiếp thu', pos: 'động từ', hsk_level: 5, lesson: 5, example_zh: '读新闻可以帮助我们吸收最新词汇。', example_pinyin: 'Dú xīnwén kěyǐ bāngzhù wǒmen xīshōu zuìxīn cíhuì.', example_vi: 'Đọc báo có thể giúp chúng ta tiếp thu từ vựng mới nhất.' },
  { hanzi: '体会', pinyin: 'tǐhuì', meaning_vi: 'cảm nhận, thấu hiểu, kinh nghiệm', pos: 'động từ/danh từ', hsk_level: 5, lesson: 5, example_zh: '只有亲自经历过，才能真正体会其中的酸甜苦辣。', example_pinyin: 'Zhǐyǒu qīnzì jīnglì guo, cái néng zhēnzhèng tǐhuì qízhōng de suān-tián-kǔ-là.', example_vi: 'Chỉ có tự mình trải qua mới thực sự thấu hiểu hết mùi vị đắng cay ngọt bùi trong đó.' },
  { hanzi: '克服', pinyin: 'kèfú', meaning_vi: 'khắc phục, vượt qua', pos: 'động từ', hsk_level: 5, lesson: 5, example_zh: '他克服了发音困难，最终通过了HSK五级。', example_pinyin: 'Tā kèfú le fāyīn kùnnan, zuìzhōng tōngguò le HSK wǔ jí.', example_vi: 'Cậu ấy đã vượt qua khó khăn về phát âm, cuối cùng đỗ HSK cấp 5.' },
  { hanzi: '珍惜', pinyin: 'zhēnxī', meaning_vi: 'trân trọng', pos: 'động từ', hsk_level: 5, lesson: 5, example_zh: '时间一去不复返，请珍惜每一分钟。', example_pinyin: 'Shíjiān yíqù bú fùfǎn, qǐng zhēnxī měi yì fēnzhōng.', example_vi: 'Thời gian một đi không trở lại, hãy trân trọng từng phút giây.' },
  { hanzi: '现象', pinyin: 'xiànxiàng', meaning_vi: 'hiện tượng', pos: 'danh từ', hsk_level: 5, lesson: 6, example_zh: '近年来电子阅读普及已成为普遍现象。', example_pinyin: 'Jìnniánlái diànzǐ yuèdú pǔjí yǐ chéngwéi pǔbiàn xiànxiàng.', example_vi: 'Những năm gần đây, đọc sách điện tử phổ biến đã trở thành hiện tượng chung.' },
  { hanzi: '普及', pinyin: 'pǔjí', meaning_vi: 'phổ cập, phổ biến rộng rãi', pos: 'động từ/tính từ', hsk_level: 5, lesson: 6, example_zh: '随着智能手机的普及，移动支付非常方便。', example_pinyin: 'Suízhe zhìnéng shǒujī de pǔjí, yídòng zhīfù fēicháng fāngbiàn.', example_vi: 'Cùng với sự phổ biến của smartphone, thanh toán di động rất tiện lợi.' },
  { hanzi: '传统', pinyin: 'chuántǒng', meaning_vi: 'truyền thống', pos: 'danh từ/tính từ', hsk_level: 5, lesson: 6, example_zh: '春节是中国最重要的传统节日之一。', example_pinyin: 'Chūnjié shì Zhōngguó zuì zhòngyào de chuántǒng jiérì zhī yī.', example_vi: 'Tết Nguyên Đán là một trong những ngày lễ truyền thống quan trọng nhất của Trung Quốc.' },
  { hanzi: '创新', pinyin: 'chuàngxīn', meaning_vi: 'đổi mới, sáng tạo', pos: 'động từ/danh từ', hsk_level: 5, lesson: 7, example_zh: '科技企业必须不断创新才能保持竞争力。', example_pinyin: 'Kējì qǐyè bìxū búduàn chuàngxīn cái néng bǎochí jìngzhēnglì.', example_vi: 'Doanh nghiệp công nghệ phải không ngừng đổi mới mới giữ được năng lực cạnh tranh.' },
  { hanzi: '资源', pinyin: 'zīyuán', meaning_vi: 'tài nguyên, nguồn lực', pos: 'danh từ', hsk_level: 5, lesson: 7, example_zh: '网上有丰富的免费语言学习资源。', example_pinyin: 'Wǎngshàng yǒu fēngfù de miǎnfèi yǔyán xuéxí zīyuán.', example_vi: 'Trên mạng có nguồn tài nguyên học ngoại ngữ miễn phí phong phú.' },
  { hanzi: '显著', pinyin: 'xiǎnzhù', meaning_vi: 'rõ rệt, nổi bật', pos: 'tính từ', hsk_level: 5, lesson: 7, example_zh: '经过半年系统训练，他的听力有了显著提升。', example_pinyin: 'Jīngguò bàn nián xìtǒng xùnliàn, tā de tīnglì yǒu le xiǎnzhù tíshēng.', example_vi: 'Sau nửa năm rèn luyện có hệ thống, kỹ năng nghe của anh ấy tiến bộ rõ rệt.' },
  { hanzi: '提倡', pinyin: 'tíchàng', meaning_vi: 'đề xướng, khuyến khích', pos: 'động từ', hsk_level: 5, lesson: 8, example_zh: '现代教育提倡学生自主探究学习。', example_pinyin: 'Xiàndài jiàoyù tíchàng xuésheng zìzhǔ tànjiū xuéxí.', example_vi: 'Giáo dục hiện đại khuyến khích học sinh tự chủ tìm tòi học hỏi.' },
  { hanzi: '保持', pinyin: 'bǎochí', meaning_vi: 'duy trì, giữ gìn', pos: 'động từ', hsk_level: 5, lesson: 8, example_zh: '学习需要保持好奇心和耐心。', example_pinyin: 'Xuéxí xūyào bǎochí hàoqíxīn hé nàixīn.', example_vi: 'Việc học cần duy trì lòng hiếu kỳ và sự kiên nhẫn.' },
  // Bài 9-12
  { hanzi: '逐渐', pinyin: 'zhújiàn', meaning_vi: 'dần dần', pos: 'phó từ', hsk_level: 5, lesson: 9, example_zh: '通过反复听写，我逐渐能听懂长句子了。', example_pinyin: 'Tōngguò fǎnfù tīngxiě, wǒ zhújiàn néng tīngdǒng cháng jùzi le.', example_vi: 'Nhờ nghe chép lặp đi lặp lại, tôi dần dần hiểu được những câu dài.' },
  { hanzi: '充分', pinyin: 'chōngfèn', meaning_vi: 'đầy đủ, trọn vẹn', pos: 'tính từ', hsk_level: 5, lesson: 9, example_zh: '我们要充分利用零碎时间来复习词汇。', example_pinyin: 'Wǒmen yào chōngfèn lìyòng língsuì shíjiān lái fùxí cíhuì.', example_vi: 'Chúng ta cần tận dụng tối đa thời gian vụn vặt để ôn từ vựng.' },
  { hanzi: '利用', pinyin: 'lìyòng', meaning_vi: 'lợi dụng, tận dụng', pos: 'động từ', hsk_level: 5, lesson: 9, example_zh: '合理利用科技产品能让学习事半功倍。', example_pinyin: 'Hélǐ lìyòng kējì chǎnpǐn néng ràng xuéxí shì bàn gōng bèi.', example_vi: 'Tận dụng hợp lý sản phẩm công nghệ giúp việc học làm ít hưởng nhiều.' },
  { hanzi: '分析', pinyin: 'fēnxī', meaning_vi: 'phân tích', pos: 'động từ', hsk_level: 5, lesson: 9, example_zh: '老师帮我们仔细分析了文章的结构。', example_pinyin: 'Lǎoshī bāng wǒmen zǐxì fēnxī le wénzhāng de jiégòu.', example_vi: 'Thầy giáo đã giúp chúng tôi phân tích kỹ cấu trúc bài viết.' },
  { hanzi: '结构', pinyin: 'jiégòu', meaning_vi: 'cấu trúc, kết cấu', pos: 'danh từ', hsk_level: 5, lesson: 9, example_zh: '掌握常用语法结构能使表达更地道。', example_pinyin: 'Zhǎngwò chángyòng yǔfǎ jiégòu néng shǐ biǎodá gèng dìdào.', example_vi: 'Nắm vững cấu trúc ngữ pháp thông dụng giúp diễn đạt tự nhiên hơn.' },
  { hanzi: '掌握', pinyin: 'zhǎngwò', meaning_vi: 'nắm vững, làm chủ', pos: 'động từ', hsk_level: 5, lesson: 10, example_zh: '他已经掌握了两千多个常用汉字。', example_pinyin: 'Tā yǐjīng zhǎngwò le liǎng qiān duō gè chángyòng Hànzì.', example_vi: 'Cậu ấy đã nắm vững hơn hai nghìn chữ Hán thông dụng.' },
  { hanzi: '地道', pinyin: 'dìdào', meaning_vi: 'thuần thục, chuẩn bản xứ', pos: 'tính từ', hsk_level: 5, lesson: 10, example_zh: '多看本地新闻有助于说出地道的中文。', example_pinyin: 'Duō kàn běndì xīnwén yǒuzhùyú shuōchū dìdào de Zhōngwén.', example_vi: 'Đọc nhiều tin tức bản địa giúp nói tiếng Trung chuẩn như người bản xứ.' },
  { hanzi: '逻辑', pinyin: 'luóji', meaning_vi: 'logic, mạch lạc', pos: 'danh từ', hsk_level: 5, lesson: 10, example_zh: '这段话的逻辑非常清晰，有说服力。', example_pinyin: 'Zhè duàn huà de luóji fēicháng qīngxī, yǒu shuōfúlì.', example_vi: 'Đoạn văn này logic vô cùng rõ ràng, có sức thuyết phục.' },
  { hanzi: '视角', pinyin: 'shìjiǎo', meaning_vi: 'góc nhìn, góc độ', pos: 'danh từ', hsk_level: 5, lesson: 10, example_zh: '换个视角看问题，往往会有意外的发现。', example_pinyin: 'Huàn gè shìjiǎo kàn wèntí, wǎngwǎng huì yǒu yìwài de fāxiàn.', example_vi: 'Đổi góc nhìn xem xét vấn đề thường sẽ có phát hiện bất ngờ.' },
  { hanzi: '成就', pinyin: 'chéngjiù', meaning_vi: 'thành tựu', pos: 'danh từ', hsk_level: 5, lesson: 10, example_zh: '每一次小小进步都会带来满满的成就感。', example_pinyin: 'Měi yí cì xiǎoxiǎo jìnbù dōu huì dàilái mǎnmǎn de chéngjiùgǎn.', example_vi: 'Mỗi bước tiến nhỏ đều mang lại cảm giác thành tựu trọn vẹn.' },
  { hanzi: '效率', pinyin: 'xiàolǜ', meaning_vi: 'hiệu suất', pos: 'danh từ', hsk_level: 5, lesson: 11, example_zh: '间隔重复算法大幅提高了记忆效率。', example_pinyin: 'Jiàngé chóngfù suànfǎ dàfú tígāo le jìyì xiàolǜ.', example_vi: 'Thuật toán lặp lại ngắt quãng nâng cao mạnh mẽ hiệu suất ghi nhớ.' },
  { hanzi: '记录', pinyin: 'jìlù', meaning_vi: 'ghi chép, ghi lại; kỷ lục', pos: 'động từ/danh từ', hsk_level: 5, lesson: 11, example_zh: '养成随时记录新词的好习惯非常关键。', example_pinyin: 'Yǎngchéng suíshí jìlù xīncí de hǎo xíguàn fēicháng guānjiàn.', example_vi: 'Hình thành thói quen ghi lại từ mới bất cứ lúc nào rất mấu chốt.' },
  { hanzi: '关键', pinyin: 'guānjiàn', meaning_vi: 'mấu chốt, then chốt', pos: 'danh từ/tính từ', hsk_level: 5, lesson: 11, example_zh: '抓住文章的关键词就能快速理解大意。', example_pinyin: 'Zhuāzhù wénzhāng de guānjiàncí jiù néng kuàisù lǐjiě dàyì.', example_vi: 'Nắm bắt từ khóa của bài viết là có thể hiểu nhanh đại ý.' },
  { hanzi: '独立', pinyin: 'dúlì', meaning_vi: 'độc lập, tự lập', pos: 'động từ/tính từ', hsk_level: 5, lesson: 11, example_zh: '现在他已经能够独立阅读长篇中文报道了。', example_pinyin: 'Xiànzài tā yǐjīng nénggòu dúlì yuèdú chángpiān Zhōngwén bàodào le.', example_vi: 'Hiện nay anh ấy đã có thể tự đọc các bài báo tiếng Trung dài.' },
  { hanzi: '报道', pinyin: 'bàodào', meaning_vi: 'bài đưa tin, phóng sự', pos: 'động từ/danh từ', hsk_level: 5, lesson: 11, example_zh: '这篇关于科技创新的报道引起了广泛关注。', example_pinyin: 'Zhè piān guānyú kējì chuàngxīn de bàodào yǐnqǐ le guǎngfàn guānzhù.', example_vi: 'Bài báo về đổi mới công nghệ này đã thu hút sự quan tâm rộng rãi.' },
  { hanzi: '关注', pinyin: 'guānzhù', meaning_vi: 'chú ý, quan tâm theo dõi', pos: 'động từ', hsk_level: 5, lesson: 11, example_zh: '环保与新能源话题持续受到社会关注。', example_pinyin: 'Huánbǎo yǔ xīn néngyuán huàtí chíxù shòudào shèhuì guānzhù.', example_vi: 'Chủ đề bảo vệ môi trường và năng lượng mới tiếp tục được xã hội quan tâm.' },
  { hanzi: '持续', pinyin: 'chíxù', meaning_vi: 'liên tục, kéo dài', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '只有持续投入时间，才能看到质的变化。', example_pinyin: 'Zhǐyǒu chíxù tóurù shíjiān, cái néng kàndào zhì de biànhuà.', example_vi: 'Chỉ có đầu tư thời gian liên tục mới thấy được sự thay đổi về chất.' },
  { hanzi: '表达', pinyin: 'biǎodá', meaning_vi: 'diễn đạt', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '语言学习的终极目标是流畅地表达思想。', example_pinyin: 'Yǔyán xuéxí de zhōngjí mùbiāo shì liúchàng de biǎodá sīxiǎng.', example_vi: 'Mục tiêu cuối cùng của học ngôn ngữ là diễn đạt tư tưởng một cách trôi chảy.' },
  { hanzi: '流畅', pinyin: 'liúchàng', meaning_vi: 'trôi chảy, lưu loát', pos: 'tính từ', hsk_level: 5, lesson: 12, example_zh: '她的发音清晰，语调流畅自然。', example_pinyin: 'Tā de fāyīn qīngxī, yǔdiào liúchàng zìrán.', example_vi: 'Phát âm của cô ấy rõ ràng, ngữ điệu trôi chảy tự nhiên.' },
  { hanzi: '收获', pinyin: 'shōuhuò', meaning_vi: 'thu hoạch, thành quả', pos: 'động từ/danh từ', hsk_level: 5, lesson: 12, example_zh: '参加这次文化交流活动让我收获颇丰。', example_pinyin: 'Cānjiā zhè cì wénhuà jiāoliú huódòng ràng wǒ shōuhuò pō fēng.', example_vi: 'Tham gia hoạt động giao lưu văn hóa lần này giúp tôi gặt hái rất nhiều.' },
  { hanzi: '感受', pinyin: 'gǎnshòu', meaning_vi: 'cảm nhận', pos: 'động từ/danh từ', hsk_level: 5, lesson: 12, example_zh: '听完这段录音，请谈谈你的感受。', example_pinyin: 'Tīngwán zhè duàn lùyīn, qǐng tántan nǐ de gǎnshòu.', example_vi: 'Nghe xong đoạn ghi âm này, hãy chia sẻ cảm nhận của bạn.' },
  { hanzi: '结合', pinyin: 'jiéhé', meaning_vi: 'kết hợp', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '把听写与朗读结合起来效果更好。', example_pinyin: 'Bǎ tīngxiě yǔ lǎngdú jiéhé qǐlái xiàoguǒ gèng hǎo.', example_vi: 'Kết hợp nghe chép chính tả với đọc to mang lại hiệu quả tốt hơn.' },
  { hanzi: '积累', pinyin: 'jīlěi', meaning_vi: 'tích lũy', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '阅读时每天积累五个地道表达。', example_pinyin: 'Yuèdú shí měitiān jīlěi wǔ gè dìdào biǎodá.', example_vi: 'Khi đọc bài, mỗi ngày tích lũy năm cách diễn đạt chuẩn.' },
  { hanzi: '广泛', pinyin: 'guǎngfàn', meaning_vi: 'rộng rãi, sâu rộng', pos: 'tính từ', hsk_level: 5, lesson: 12, example_zh: '阅读主题广泛，涵盖文化、科技与日常生活。', example_pinyin: 'Yuèdú zhǔtí guǎngfàn, hángài wénhuà, kējì yǔ rìcháng shēnghuó.', example_vi: 'Chủ đề đọc rộng rãi, bao quát văn hóa, công nghệ và đời sống thường nhật.' },
  { hanzi: '涵盖', pinyin: 'hángài', meaning_vi: 'bao quát, bao hàm', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '这份复习资料涵盖了前五级的核心语法。', example_pinyin: 'Zhè fèn fùxí zīliào hángài le qián wǔ jí de héxīn yǔfǎ.', example_vi: 'Tài liệu ôn tập này bao quát toàn bộ ngữ pháp cốt lõi của 5 cấp đầu.' },
  { hanzi: '核心', pinyin: 'héxīn', meaning_vi: 'cốt lõi, hạt nhân', pos: 'danh từ', hsk_level: 5, lesson: 12, example_zh: '理解核心概念后，做练习会轻松得多。', example_pinyin: 'Lǐjiě héxīn gàiniàn hòu, zuò liànxí huì qīngsōng de duō.', example_vi: 'Sau khi hiểu khái niệm cốt lõi, làm bài tập sẽ nhẹ nhàng hơn nhiều.' },
  { hanzi: '概念', pinyin: 'gàiniàn', meaning_vi: 'khái niệm', pos: 'danh từ', hsk_level: 5, lesson: 12, example_zh: '通过例句能更直观地掌握抽象概念。', example_pinyin: 'Tōngguò lìjù néng gèng zhíguān de zhǎngwò chōuxiàng gàiniàn.', example_vi: 'Thông qua câu ví dụ có thể nắm trực quan hơn các khái niệm trừu tượng.' },
  { hanzi: '巩固', pinyin: 'gǒnggù', meaning_vi: 'củng cố', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '做完练习后别忘了巩固薄弱环节。', example_pinyin: 'Zuòwán liànxí hòu bié wàng le gǒnggù bóruò huánjié.', example_vi: 'Làm xong bài tập đừng quên củng cố những phần còn yếu.' },
  { hanzi: '实现', pinyin: 'shíxiàn', meaning_vi: 'thực hiện, biến thành hiện thực', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '每天进步一点点，最终实现流利沟通的梦想。', example_pinyin: 'Měitiān jìnbù yìdiǎndiǎn, zuìzhōng shíxiàn liúlì gōutōng de mèngxiǎng.', example_vi: 'Mỗi ngày tiến bộ một chút, cuối cùng thực hiện ước mơ giao tiếp trôi chảy.' },
  { hanzi: '启发', pinyin: 'qǐfā', meaning_vi: 'khơi gợi, truyền cảm hứng', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '这篇文章给了我新的思考方向。', example_pinyin: 'Zhè piān wénzhāng gěi le wǒ xīn de sīkǎo fāngxiàng.', example_vi: 'Bài viết này mang lại cho tôi hướng suy nghĩ mới.' },
  { hanzi: '完善', pinyin: 'wánshàn', meaning_vi: 'hoàn thiện', pos: 'động từ/tính từ', hsk_level: 5, lesson: 12, example_zh: '通过录音回放，我不断完善自己的语音语调。', example_pinyin: 'Tōngguò lùyīn huífàng, wǒ búduàn wánshàn zìjǐ de yǔyīn yǔdiào.', example_vi: 'Nhờ nghe lại bản ghi âm, tôi không ngừng hoàn thiện phát âm và ngữ điệu của mình.' },
  { hanzi: '专注', pinyin: 'zhuānzhù', meaning_vi: 'chuyên chú, tập trung cao độ', pos: 'động từ/tính từ', hsk_level: 5, lesson: 12, example_zh: '学习时保持专注能大大缩短记忆时间。', example_pinyin: 'Xuéxí shí bǎochí zhuānzhù néng dàdà suōduǎn jìyì shíjiān.', example_vi: 'Giữ sự tập trung khi học có thể rút ngắn đáng kể thời gian ghi nhớ.' },
  { hanzi: '鼓励', pinyin: 'gǔlì', meaning_vi: 'khích lệ', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '给自己的进步一点儿鼓励，继续坚持下去。', example_pinyin: 'Gěi zìjǐ de jìnbù yìdiǎnr gǔlì, jìxù jiānchí xiàqù.', example_vi: 'Hãy khích lệ sự tiến bộ của bản thân và tiếp tục kiên trì.' },
  { hanzi: '挑战', pinyin: 'tiǎozhàn', meaning_vi: 'thử thách', pos: 'động từ/danh từ', hsk_level: 5, lesson: 12, example_zh: '听写HSK五级长句对我来说是一次有趣的挑战。', example_pinyin: 'Tīngxiě HSK wǔ jí cháng jù duì wǒ láishuō shì yí cì yǒuqù de tiǎozhàn.', example_vi: 'Nghe chép câu dài HSK 5 đối với tôi là một thử thách thú vị.' },
  { hanzi: '突破', pinyin: 'tūpò', meaning_vi: 'đột phá, vượt ngưỡng', pos: 'động từ/danh từ', hsk_level: 5, lesson: 12, example_zh: '每天朗读十分钟帮助我突破了口语瓶颈。', example_pinyin: 'Měitiān lǎngdú shí fēnzhōng bāngzhù wǒ tūpò le kǒuyǔ píngjǐng.', example_vi: 'Mỗi ngày đọc to 10 phút giúp tôi bứt phá nút thắt khẩu ngữ.' },
  { hanzi: '效率', pinyin: 'xiàolǜ', meaning_vi: 'hiệu suất', pos: 'danh từ', hsk_level: 5, lesson: 12, example_zh: '科学的复习节奏是提高记忆效率的秘诀。', example_pinyin: 'Kēxué de fùxí jiézòu shì tígāo jìyì xiàolǜ de mìjué.', example_vi: 'Nhịp độ ôn tập khoa học là bí quyết nâng cao hiệu suất ghi nhớ.' },
  { hanzi: '节奏', pinyin: 'jiézòu', meaning_vi: 'nhịp điệu, tiết tấu', pos: 'danh từ', hsk_level: 5, lesson: 12, example_zh: '掌握说话节奏能让汉语听起来更顺耳。', example_pinyin: 'Zhǎngwò shuōhuà jiézòu néng ràng Hànyǔ tīng qǐlái gèng shùn’ěr.', example_vi: 'Nắm được nhịp điệu nói giúp tiếng Hán nghe êm tai hơn.' },
  { hanzi: '秘诀', pinyin: 'mìjué', meaning_vi: 'bí quyết', pos: 'danh từ', hsk_level: 5, lesson: 12, example_zh: '背单词没有别的秘诀，唯有定时重复与造句。', example_pinyin: 'Bèi dāncí méiyǒu bié de mìjué, wéiyǒu dìngshí chóngfù yǔ zàojù.', example_vi: 'Học thuộc từ vựng chẳng có bí quyết nào khác, chỉ có lặp lại đúng lúc và đặt câu.' },
  { hanzi: '培养', pinyin: 'péiyǎng', meaning_vi: 'nuôi dưỡng, bồi dưỡng', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '阅读中文原版文章有助于培养语感。', example_pinyin: 'Yuèdú Zhōngwén yuánbǎn wénzhāng yǒuzhùyú péiyǎng yǔgǎn.', example_vi: 'Đọc bài viết tiếng Trung nguyên bản giúp bồi dưỡng cảm ngữ.' },
  { hanzi: '体会', pinyin: 'tǐhuì', meaning_vi: 'cảm nhận sâu sắc', pos: 'động từ', hsk_level: 5, lesson: 12, example_zh: '在语境中记忆单词，才能体会词义的细微差别。', example_pinyin: 'Zài yǔjìng zhōng jìyì dāncí, cái néng tǐhuì cíyì de xìwēi chābié.', example_vi: 'Nhớ từ trong ngữ cảnh mới cảm nhận được sự khác biệt tinh tế về nghĩa của từ.' },
];

const uniqueVocab = (arr) => {
  const seen = new Set();
  return arr.filter((x) => {
    if (seen.has(x.hanzi)) return false;
    seen.add(x.hanzi);
    return true;
  });
};

const HSK4_GRAMMAR = [
  {
    code: 'HSK4-G01',
    pattern: '不仅……，而且……',
    title: 'Cấu trúc tăng tiến 不仅……而且……',
    hsk_level: 4,
    lesson: 1,
    explanation_vi: 'Diễn đạt hai lớp ý nghĩa tăng tiến (không chỉ A mà còn B). Vế 2 thường đi kèm 还, 也, 更 để tăng sức nặng.',
    usage_note: 'Khi chủ ngữ hai vế giống nhau, đặt 不仅 sau chủ ngữ.',
    examples: [
      { zh: '他不仅工作认真，而且非常有幽默感。', pinyin: 'Tā bùjǐn gōngzuò rènzhēn, érqiě fēicháng yǒu yōumògǎn.', vi: 'Anh ấy không chỉ làm việc nghiêm túc mà còn rất có khiếu hài hước.', blank_target: '不仅', tokens: ['他', '不仅', '工作', '认真', '，', '而且', '非常', '有', '幽默感', '。'] },
      { zh: '阅读不仅能丰富知识，而且还能提高写作能力。', pinyin: 'Yuèdú bùjǐn néng fēngfù zhīshi, érqiě hái néng tígāo xiězuò nénglì.', vi: 'Đọc sách không chỉ làm phong phú kiến thức mà còn nâng cao khả năng viết.', blank_target: '而且', tokens: ['阅读', '不仅', '能', '丰富', '知识', '，', '而且', '还能', '提高', '写作', '能力', '。'] }
    ]
  },
  {
    code: 'HSK4-G02',
    pattern: '无论……，都……',
    title: 'Cấu trúc bao quát điều kiện 无论……都……',
    hsk_level: 4,
    lesson: 4,
    explanation_vi: 'Dù trong bất kỳ điều kiện nào (thường đi với đại từ nghi vấn như 什么, 怎么, 哪里, 谁 hoặc A 还是 B), kết quả phía sau 都 không thay đổi.',
    usage_note: 'Bắt buộc có 都 hoặc 也 ở vế kết quả.',
    examples: [
      { zh: '无论遇到什么困难，我们都不要轻易放弃。', pinyin: 'Wúlùn yùdào shénme kùnnan, wǒmen dōu búyào qīngyì fàngqì.', vi: 'Dù gặp khó khăn gì, chúng ta đều đừng dễ dàng bỏ cuộc.', blank_target: '无论', tokens: ['无论', '遇到', '什么', '困难', '，', '我们', '都', '不要', '轻易', '放弃', '。'] },
      { zh: '无论明天去不去，你都要提前告诉我。', pinyin: 'Wúlùn míngtiān qù bu qù, nǐ dōu yào tíqián gàosu wǒ.', vi: 'Dù ngày mai có đi hay không, bạn đều phải báo trước cho tôi.', blank_target: '都要', tokens: ['无论', '明天', '去不去', '，', '你', '都要', '提前', '告诉我', '。'] }
    ]
  },
  {
    code: 'HSK4-G03',
    pattern: '既然……，就……',
    title: 'Câu suy luận dựa trên sự thật đã biết 既然……就……',
    hsk_level: 4,
    lesson: 5,
    explanation_vi: 'Vì đã có một sự thật xác định (既然: đã... rồi), nên suy ra hành động hoặc kết luận hợp lý (就: thì).',
    usage_note: 'Khác với 因为 (giải thích nguyên nhân khách quan); 既然 thường dẫn tới lời khuyên, đề nghị hoặc kết luận.',
    examples: [
      { zh: '既然你决定参加比赛，就应该认真准备。', pinyin: 'Jìrán nǐ juédìng cānjiā bǐsài, jiù yīnggāi rènzhēn zhǔnbèi.', vi: 'Đã quyết định tham gia cuộc thi thì bạn nên chuẩn bị nghiêm túc.', blank_target: '既然', tokens: ['既然', '你', '决定', '参加', '比赛', '，', '就', '应该', '认真', '准备', '。'] },
      { zh: '既然外边在下大雨，我们就在家休息吧。', pinyin: 'Jìrán wàibian zài xià dàyǔ, wǒmen jiù zài jiā xiūxi ba.', vi: 'Đã đang mưa to ngoài kia thì chúng ta ở nhà nghỉ ngơi đi.', blank_target: '就', tokens: ['既然', '外边', '在', '下大雨', '，', '我们', '就', '在家', '休息', '吧', '。'] }
    ]
  },
  {
    code: 'HSK4-G04',
    pattern: '即使……，也……',
    title: 'Câu giả thiết nhượng bộ 即使……也……',
    hsk_level: 4,
    lesson: 7,
    explanation_vi: 'Cho dù giả sử điều kiện cực đoan nhất xảy ra (即使), kết quả vẫn giữ nguyên (也).',
    usage_note: 'Khác với 虽然 (sự thật đã xảy ra); 即使 dùng cho giả thiết chưa xảy ra.',
    examples: [
      { zh: '即使遇到失败，我也会勇敢地坚持下去。', pinyin: 'Jíshǐ yùdào shībài, wǒ yě huì yǒnggǎn de jiānchí xiàqù.', vi: 'Cho dù gặp thất bại, tôi cũng sẽ dũng cảm kiên trì tiếp tục.', blank_target: '即使', tokens: ['即使', '遇到', '失败', '，', '我', '也会', '勇敢地', '坚持', '下去', '。'] },
      { zh: '即使工作再忙，每天也要抽出时间运动。', pinyin: 'Jíshǐ gōngzuò zài máng, měitiān yě yào chōuchū shíjiān yùndòng.', vi: 'Cho dù công việc bận đến đâu, mỗi ngày cũng phải tranh thủ thời gian tập thể dục.', blank_target: '也要', tokens: ['即使', '工作', '再忙', '，', '每天', '也要', '抽出', '时间', '运动', '。'] }
    ]
  },
  {
    code: 'HSK4-G05',
    pattern: '通过 + Phương thức / Nỗ lực',
    title: 'Giới từ 通过 (thông qua, nhờ vào)',
    hsk_level: 4,
    lesson: 3,
    explanation_vi: 'Chỉ phương tiện, cách thức hoặc quá trình để đạt được một kết quả nhất định. Thường đặt trước chủ ngữ hoặc sau chủ ngữ.',
    usage_note: 'Phân biệt 通过 làm giới từ ("thông qua") và làm động từ ("vượt qua/thông qua kỳ thi").',
    examples: [
      { zh: '通过每天听写练习，我的听力提高了很多。', pinyin: 'Tōngguò měitiān tīngxiě liànxí, wǒ de tīnglì tígāo le hěn duō.', vi: 'Thông qua việc luyện nghe chép mỗi ngày, kỹ năng nghe của tôi đã tiến bộ rất nhiều.', blank_target: '通过', tokens: ['通过', '每天', '听写', '练习', '，', '我的', '听力', '提高了', '很多', '。'] },
      { zh: '我们要通过有效沟通来解决工作中的误会。', pinyin: 'Wǒmen yào tōngguò yǒuxiào gōutōng lái jiějué gōngzuò zhōng de wùhuì.', vi: 'Chúng ta cần thông qua giao tiếp hiệu quả để giải quyết hiểu lầm trong công việc.', blank_target: '通过', tokens: ['我们', '要', '通过', '有效', '沟通', '来', '解决', '工作中的', '误会', '。'] }
    ]
  },
  {
    code: 'HSK4-G06',
    pattern: '……，因此……',
    title: 'Liên từ kết quả văn viết 因此 (do đó, vì vậy)',
    hsk_level: 4,
    lesson: 6,
    explanation_vi: 'Mang sắc thái trang trọng hơn 所以, dùng để nối từ nguyên nhân phía trước dẫn đến kết luận ở vế sau.',
    usage_note: 'Không đứng cùng 因为 (không nói 因为…因此…).',
    examples: [
      { zh: '他有着丰富的工作经验，因此很快适应了新环境。', pinyin: 'Tā yǒuzhe fēngfù de gōngzuò jīngyàn, yīncǐ hěn kuài shìyìng le xīn huánjìng.', vi: 'Anh ấy có kinh nghiệm làm việc phong phú, do đó nhanh chóng thích nghi với môi trường mới.', blank_target: '因此', tokens: ['他', '有着', '丰富的', '工作', '经验', '，', '因此', '很快', '适应了', '新环境', '。'] },
      { zh: '垃圾分类能节约资源，因此值得大家支持。', pinyin: 'Lājī fēnlèi néng jiéyuē zīyuán, yīncǐ zhídé dàjiā zhīchí.', vi: 'Phân loại rác có thể tiết kiệm tài nguyên, vì vậy đáng để mọi người ủng hộ.', blank_target: '因此', tokens: ['垃圾', '分类', '能', '节约', '资源', '，', '因此', '值得', '大家', '支持', '。'] }
    ]
  },
  {
    code: 'HSK4-G07',
    pattern: '难道……吗？',
    title: 'Câu phản vấn nhấn mạnh 难道……吗？',
    hsk_level: 4,
    lesson: 8,
    explanation_vi: 'Dùng để nhấn mạnh thái độ nghi ngờ, ngạc nhiên hoặc khẳng định mạnh mẽ ("Lẽ nào... sao?").',
    usage_note: 'Câu phản vấn khẳng định mang nghĩa phủ định và ngược lại.',
    examples: [
      { zh: '难道你忘了明天上午有重要面试吗？', pinyin: 'Nándào nǐ wàng le míngtiān shàngwǔ yǒu zhòngyào miànshì ma?', vi: 'Lẽ nào bạn quên sáng mai có buổi phỏng vấn quan trọng sao?', blank_target: '难道', tokens: ['难道', '你', '忘了', '明天', '上午', '有', '重要', '面试', '吗', '？'] },
      { zh: '这么简单的问题，难道你也不明白吗？', pinyin: 'Zhème jiǎndān de wèntí, nándào nǐ yě bù míngbai ma?', vi: 'Vấn đề đơn giản thế này, lẽ nào bạn cũng không hiểu sao?', blank_target: '难道', tokens: ['这么', '简单的', '问题', '，', '难道', '你', '也不', '明白', '吗', '？'] }
    ]
  },
  {
    code: 'HSK4-G08',
    pattern: '随着 + Danh từ/Cụm động từ',
    title: 'Giới từ 随着 (cùng với sự phát triển/thay đổi của...)',
    hsk_level: 4,
    lesson: 10,
    explanation_vi: 'Biểu thị sự việc phía sau thay đổi tương ứng cùng với quá trình phát triển hay biến chuyển của sự vật phía trước.',
    usage_note: 'Sau 随着 thường là những danh từ/động từ chỉ xu thế biến đổi như 发展, 提高, 变化, 时间.',
    examples: [
      { zh: '随着科技的发展，在线学习变得越来越普及。', pinyin: 'Suízhe kējì de fāzhǎn, zàixiàn xuéxí biàn de yuèláiyuè pǔjí.', vi: 'Cùng với sự phát triển của công nghệ, việc học trực tuyến ngày càng phổ biến.', blank_target: '随着', tokens: ['随着', '科技的', '发展', '，', '在线', '学习', '变得', '越来越', '普及', '。'] },
      { zh: '随着词汇量的积累，我能读懂更多中文文章了。', pinyin: 'Suízhe cíhuìliàng de jīlěi, wǒ néng dúdǒng gèng duō Zhōngwén wénzhāng le.', vi: 'Cùng với sự tích lũy vốn từ vựng, tôi có thể đọc hiểu nhiều bài viết tiếng Trung hơn.', blank_target: '随着', tokens: ['随着', '词汇量的', '积累', '，', '我', '能', '读懂', '更多', '中文', '文章了', '。'] }
    ]
  },
  {
    code: 'HSK4-G09',
    pattern: '……，然而 / 不过 / 却……',
    title: 'Phó từ chuyển ý 却 (nhưng mà, lại)',
    hsk_level: 4,
    lesson: 2,
    explanation_vi: 'Đặt sau chủ ngữ ở vế thứ hai (có thể kết hợp với 虽然 ở vế đầu) để diễn đạt sự tương phản, bất ngờ.',
    usage_note: '却 là phó từ nên KHÔNG bao giờ đứng trước chủ ngữ (sai: 却他不来 -> đúng: 他却不来).',
    examples: [
      { zh: '这个工作压力很大，他却从不抱怨。', pinyin: 'Zhège gōngzuò yālì hěn dà, tā què cóng bù bàoyuàn.', vi: 'Công việc này áp lực rất lớn, thế nhưng anh ấy chưa từng phàn nàn.', blank_target: '却', tokens: ['这个', '工作', '压力', '很大', '，', '他', '却', '从不', '抱怨', '。'] },
      { zh: '虽然已经学了三年，他却还不敢开口说话。', pinyin: 'Suīrán yǐjīng xué le sān nián, tā què hái bù gǎn kāikǒu shuōhuà.', vi: 'Tuy đã học ba năm rồi, vậy mà cậu ấy vẫn chưa dám mở miệng nói chuyện.', blank_target: '却', tokens: ['虽然', '已经', '学了', '三年', '，', '他', '却', '还', '不敢', '开口', '说话', '。'] }
    ]
  },
  {
    code: 'HSK4-G10',
    pattern: '……，否则……',
    title: 'Liên từ cảnh báo kết quả xấu 否则 (nếu không thì)',
    hsk_level: 4,
    lesson: 9,
    explanation_vi: 'Nối tiếp một yêu cầu/khuyên nhủ để chỉ hậu quả nếu không làm theo điều đó.',
    usage_note: 'Tương đương với 不然 nhưng trang trọng hơn trong văn viết.',
    examples: [
      { zh: '请按时复习旧词，否则很容易遗忘。', pinyin: 'Qǐng ànshí fùxí jiù cí, fǒuzé hěn róngyì yíwàng.', vi: 'Hãy ôn tập từ cũ đúng hạn, nếu không sẽ rất dễ quên.', blank_target: '否则', tokens: ['请', '按时', '复习', '旧词', '，', '否则', '很容易', '遗忘', '。'] },
      { zh: '我们要保护自然环境，否则将影响未来生活。', pinyin: 'Wǒmen yào bǎohù zìrán huánjìng, fǒuzé jiāng yǐngxiǎng wèilái shēnghuó.', vi: 'Chúng ta phải bảo vệ môi trường tự nhiên, nếu không sẽ ảnh hưởng cuộc sống tương lai.', blank_target: '否则', tokens: ['我们', '要', '保护', '自然', '环境', '，', '否则', '将', '影响', '未来', '生活', '。'] }
    ]
  }
];

const HSK5_GRAMMAR = [
  {
    code: 'HSK5-G01',
    pattern: '只有……，才……',
    title: 'Điều kiện duy nhất 只有……才……',
    hsk_level: 5,
    lesson: 1,
    explanation_vi: 'Chỉ rõ điều kiện cần thiết và duy nhất (只有) để đạt được kết quả mong muốn (才).',
    usage_note: '才 luôn đứng sau chủ ngữ vế thứ 2. Không nhầm lẫn giữa 才 và 就 (只要…就…).',
    examples: [
      { zh: '只有充分掌握基础语法，才能表达得更加地道。', pinyin: 'Zhǐyǒu chōngfèn zhǎngwò jīchǔ yǔfǎ, cái néng biǎodá de gèngjiā dìdào.', vi: 'Chỉ có nắm vững đầy đủ ngữ pháp cơ bản mới có thể diễn đạt chuẩn xác hơn.', blank_target: '才能', tokens: ['只有', '充分', '掌握', '基础', '语法', '，', '才能', '表达得', '更加', '地道', '。'] },
      { zh: '只有经历过挑战，我们才能体会成功的喜悦。', pinyin: 'Zhǐyǒu jīnglì guo tiǎozhàn, wǒmen cái néng tǐhuì chénggōng de xǐyuè.', vi: 'Chỉ khi từng trải qua thử thách, chúng ta mới thấu hiểu niềm vui của thành công.', blank_target: '只有', tokens: ['只有', '经历过', '挑战', '，', '我们', '才能', '体会', '成功的', '喜悦', '。'] }
    ]
  },
  {
    code: 'HSK5-G02',
    pattern: '……，从而……',
    title: 'Liên từ chỉ kết quả tiếp nối 从而 (từ đó dẫn đến)',
    hsk_level: 5,
    lesson: 3,
    explanation_vi: 'Biểu thị vế trước là phương pháp hoặc nguyên nhân, dẫn tới mục đích hoặc kết quả tốt ở vế sau. Thường dùng trong văn viết học thuật và báo chí.',
    usage_note: 'Không đứng đầu câu; luôn nối hai vế câu có quan hệ mục đích-kết quả.',
    examples: [
      { zh: '他改善了学习方法，从而显著提高了记忆效率。', pinyin: 'Tā gǎishàn le xuéxí fāngfǎ, cóng’ér xiǎnzhù tígāo le jìyì xiàolǜ.', vi: 'Cậu ấy đã cải thiện phương pháp học, từ đó nâng cao rõ rệt hiệu suất ghi nhớ.', blank_target: '从而', tokens: ['他', '改善了', '学习', '方法', '，', '从而', '显著', '提高了', '记忆', '效率', '。'] },
      { zh: '通过对比录音，学生能及时发现发音错误，从而加以完善。', pinyin: 'Tōngguò duìbǐ lùyīn, xuésheng néng jíshí fāxiàn fāyīn cuòwù, cóng’ér jiāyǐ wánshàn.', vi: 'Qua đối chiếu bản ghi âm, học viên kịp thời phát hiện lỗi phát âm để từ đó hoàn thiện.', blank_target: '从而', tokens: ['通过', '对比', '录音', '，', '学生', '能', '及时', '发现', '发音', '错误', '，', '从而', '加以', '完善', '。'] }
    ]
  },
  {
    code: 'HSK5-G03',
    pattern: '……，甚至……',
    title: 'Phó từ/Liên từ nhấn mạnh tột bậc 甚至 (thậm chí)',
    hsk_level: 5,
    lesson: 5,
    explanation_vi: 'Đưa ra ví dụ nổi bật nhất, vượt mức bình thường để làm rõ tính chất sự việc ở vế trước.',
    usage_note: 'Có thể đặt trước danh từ, động từ hoặc đầu phân câu cuối.',
    examples: [
      { zh: '她不仅能读懂中文报纸，甚至还能自己写短篇故事。', pinyin: 'Tā bùjǐn néng dúdǒng Zhōngwén bàozhǐ, shènzhì hái néng zìjǐ xiě duǎnpiān gùshi.', vi: 'Cô ấy không chỉ đọc hiểu báo tiếng Trung, thậm chí còn tự viết được truyện ngắn.', blank_target: '甚至', tokens: ['她', '不仅', '能', '读懂', '中文', '报纸', '，', '甚至', '还能', '自己', '写', '短篇', '故事', '。'] },
      { zh: '科技让人们足不出户就能购物，甚至完成远程医疗。', pinyin: 'Kējì ràng rénmen zú bù chū hù jiù néng gòuwù, shènzhì wánchéng yuǎnchéng yīliáo.', vi: 'Công nghệ giúp con người không cần ra khỏi nhà vẫn mua sắm được, thậm chí khám chữa bệnh từ xa.', blank_target: '甚至', tokens: ['科技', '让', '人们', '足不出户', '就能', '购物', '，', '甚至', '完成', '远程', '医疗', '。'] }
    ]
  },
  {
    code: 'HSK5-G04',
    pattern: '……，否则 / 要不然……',
    title: 'Liên từ chuyển ý văn nói/viết 否则 và 要不然',
    hsk_level: 5,
    lesson: 6,
    explanation_vi: 'Chỉ điều kiện giả định trái ngược với vế đầu, thường kéo theo hậu quả không mong muốn.',
    usage_note: '否则 mang tính chính thức; 要不然 mang tính khẩu ngữ tự nhiên.',
    examples: [
      { zh: '每天必须把核心词汇复习巩固好，否则学得再多也容易忘。', pinyin: 'Měitiān bìxū bǎ héxīn cíhuì fùxí gǒnggù hǎo, fǒuzé xué de zài duō yě róngyì wàng.', vi: 'Mỗi ngày phải ôn tập củng cố kỹ từ vựng cốt lõi, nếu không học nhiều đến mấy cũng dễ quên.', blank_target: '否则', tokens: ['每天', '必须', '把', '核心', '词汇', '复习', '巩固好', '，', '否则', '学得', '再多', '也', '容易忘', '。'] },
      { zh: '你得先分析清楚文章逻辑，要不然很难写好总结。', pinyin: 'Nǐ děi xiān fēnxī qīngchu wénzhāng luóji, yàoburán hěn nán xiěhǎo zǒngjié.', vi: 'Bạn phải phân tích rõ logic bài viết trước, nếu không rất khó viết tốt phần tóm tắt.', blank_target: '要不然', tokens: ['你得', '先', '分析', '清楚', '文章', '逻辑', '，', '要不然', '很难', '写好', '总结', '。'] }
    ]
  },
  {
    code: 'HSK5-G05',
    pattern: '对……而言 / 对……来说',
    title: 'Cấu trúc nêu lập trường 对……而言',
    hsk_level: 5,
    lesson: 4,
    explanation_vi: 'Giới thiệu đối tượng hoặc góc độ xem xét nhận định ("Đối với... mà nói"). "对……而言" trang trọng hơn "对……来说".',
    usage_note: 'Luôn đứng đầu câu hoặc trước vị ngữ nhận xét.',
    examples: [
      { zh: '对我而言，听写句子是提高语感最有效的途径。', pinyin: 'Duì wǒ éryán, tīngxiě jùzi shì tígāo yǔgǎn zuì yǒuxiào de tújìng.', vi: 'Đối với tôi mà nói, nghe chép câu là con đường hiệu quả nhất để nâng cao cảm ngữ.', blank_target: '而言', tokens: ['对', '我', '而言', '，', '听写', '句子', '是', '提高', '语感', '最有效的', '途径', '。'] },
      { zh: '对现代年轻人来说，平衡工作与生活是一项重要课题。', pinyin: 'Duì xiàndài niánqīngrén láishuō, pínghéng gōngzuò yǔ shēnghuó shì yí xiàng zhòngyào kètí.', vi: 'Đối với người trẻ hiện đại, cân bằng công việc và cuộc sống là một bài toán quan trọng.', blank_target: '来说', tokens: ['对', '现代', '年轻人', '来说', '，', '平衡', '工作', '与', '生活', '是', '一项', '重要', '课题', '。'] }
    ]
  },
  {
    code: 'HSK5-G06',
    pattern: '由于……，因此……',
    title: 'Cặp quan hệ nguyên nhân-kết quả văn viết 由于……因此……',
    hsk_level: 5,
    lesson: 7,
    explanation_vi: 'Thường dùng trong báo chí và văn bản chính thức để nêu rõ nguyên nhân (由于) dẫn tới hệ quả (因此/因而).',
    usage_note: '由于 có thể đứng trước cả câu hoặc cụm danh từ, còn 因为 đôi khi ít trang trọng hơn.',
    examples: [
      { zh: '由于智能手机高度普及，因此人们获取新闻的方式发生了很大转变。', pinyin: 'Yóuyú zhìnéng shǒujī gàodù pǔjí, yīncǐ rénmen huòqǔ xīnwén de fāngshì fāshēng le hěn dà zhuǎnbiàn.', vi: 'Do điện thoại thông minh phổ biến cao, vì vậy cách mọi người tiếp nhận tin tức đã có chuyển biến lớn.', blank_target: '由于', tokens: ['由于', '智能', '手机', '高度', '普及', '，', '因此', '人们', '获取', '新闻的', '方式', '发生了', '很大', '转变', '。'] },
      { zh: '由于他坚持记录日常生词，因此很快突破了阅读难关。', pinyin: 'Yóuyú tā jiānchí jìlù rìcháng shēngcí, yīncǐ hěn kuài tūpò le yuèdú nánguān.', vi: 'Nhờ cậu ấy kiên trì ghi lại từ mới hằng ngày nên đã nhanh chóng vượt qua rào cản đọc hiểu.', blank_target: '由于', tokens: ['由于', '他', '坚持', '记录', '日常', '生词', '，', '因此', '很快', '突破了', '阅读', '难关', '。'] }
    ]
  },
  {
    code: 'HSK5-G07',
    pattern: '……，否则 / 否则的话…… / 至于……',
    title: 'Giới từ chuyển đề tài 至于 (còn về phần...)',
    hsk_level: 5,
    lesson: 8,
    explanation_vi: 'Dùng ở đầu vế câu thứ hai để chuyển sang nhắc tới một khía cạnh hoặc sự việc liên quan khác ("Còn về... thì...").',
    usage_note: 'Không đứng đầu đoạn văn khi chưa có bối cảnh phía trước.',
    examples: [
      { zh: '我已经掌握了基本语法，至于更复杂的句型，还需要慢慢积累。', pinyin: 'Wǒ yǐjīng zhǎngwò le jīběn yǔfǎ, zhìyú gèng fùzá de jùxíng, hái xūyào mànmàn jīlěi.', vi: 'Tôi đã nắm vững ngữ pháp cơ bản rồi, còn về các mẫu câu phức tạp hơn thì vẫn cần tích lũy từ từ.', blank_target: '至于', tokens: ['我', '已经', '掌握了', '基本', '语法', '，', '至于', '更复杂的', '句型', '，', '还', '需要', '慢慢', '积累', '。'] },
      { zh: '这篇文章的亮点在于视角新颖，至于语言细节，还可以再完善。', pinyin: 'Zhè piān wénzhāng de liàngdiǎn zàiyú shìjiǎo xīnyǐng, zhìyú yǔyán xìjié, hái kěyǐ zài wánshàn.', vi: 'Điểm sáng của bài viết này nằm ở góc nhìn mới mẻ, còn về chi tiết ngôn ngữ thì vẫn có thể hoàn thiện thêm.', blank_target: '至于', tokens: ['这篇', '文章的', '亮点', '在于', '视角', '新颖', '，', '至于', '语言', '细节', '，', '还可以', '再', '完善', '。'] }
    ]
  },
  {
    code: 'HSK5-G08',
    pattern: '……在于……',
    title: 'Động từ 在于 (nằm ở chỗ, cốt lõi là tại)',
    hsk_level: 5,
    lesson: 9,
    explanation_vi: 'Chỉ rõ bản chất, nguyên nhân cốt lõi hoặc mấu chốt của một sự việc (A 的关键在于 B).',
    usage_note: 'Sau 在于 thường là cụm danh từ hoặc tiểu câu chỉ nguyên nhân/mấu chốt.',
    examples: [
      { zh: '语言学习的秘诀在于每天持续不断的积累。', pinyin: 'Yǔyán xuéxí de mìjué zàiyú měitiān chíxù búduàn de jīlěi.', vi: 'Bí quyết học ngôn ngữ nằm ở sự tích lũy liên tục không ngừng mỗi ngày.', blank_target: '在于', tokens: ['语言', '学习的', '秘诀', '在于', '每天', '持续', '不断的', '积累', '。'] },
      { zh: '这个项目成功的关键在于团队成员充分的沟通与配合。', pinyin: 'Zhège xiàngmù chénggōng de guānjiàn zàiyú tuánduì chéngyuán chōngfèn de gōutōng yǔ pèihé.', vi: 'Chìa khóa thành công của dự án này nằm ở sự giao tiếp và phối hợp đầy đủ giữa các thành viên.', blank_target: '在于', tokens: ['这个', '项目', '成功的', '关键', '在于', '团队', '成员', '充分的', '沟通与', '配合', '。'] }
    ]
  },
  {
    code: 'HSK5-G09',
    pattern: '之所以……，是因为……',
    title: 'Đảo ngược kết quả trước nguyên nhân 之所以……是因为……',
    hsk_level: 5,
    lesson: 10,
    explanation_vi: 'Đặt kết quả lên trước để nhấn mạnh và thu hút sự chú ý vào lời giải thích nguyên nhân phía sau ("Sở dĩ A là bởi vì B").',
    usage_note: 'Rất hay gặp trong bài đọc hiểu HSK 5 khi tác giả giải thích lý do của một hiện tượng.',
    examples: [
      { zh: '他之所以进步如此显著，是因为把听写与朗读结合了起来。', pinyin: 'Tā zhīsuǒyǐ jìnbù rúcǐ xiǎnzhù, shì yīnwèi bǎ tīngxiě yǔ lǎngdú jiéhé le qǐlái.', vi: 'Sở dĩ anh ấy tiến bộ rõ rệt như vậy là vì đã kết hợp nghe chép với đọc to.', blank_target: '之所以', tokens: ['他', '之所以', '进步', '如此', '显著', '，', '是因为', '把', '听写与', '朗读', '结合了', '起来', '。'] },
      { zh: '这篇文章之所以受关注，是因为分析了大家关心的问题。', pinyin: 'Zhè piān wénzhāng zhīsuǒyǐ shòu guānzhù, shì yīnwèi fēnxī le dàjiā guānxīn de wèntí.', vi: 'Bài viết này sở dĩ được chú ý là bởi vì đã phân tích vấn đề mọi người quan tâm.', blank_target: '是因为', tokens: ['这篇', '文章', '之所以', '受关注', '，', '是因为', '分析了', '大家', '关心的', '问题', '。'] }
    ]
  },
  {
    code: 'HSK5-G10',
    pattern: '……，何况……',
    title: 'Câu tăng tiến phản vấn ……，何况…… (huống hồ là...)',
    hsk_level: 5,
    lesson: 12,
    explanation_vi: 'Đặt một điều đã rõ ràng ở vế trước để làm nổi bật điều hiển nhiên hơn nữa ở vế sau (Thường đi cùng 连……都…… hoặc 本来就……).',
    usage_note: 'Có thể kết hợp với 更 hoặc 也 trong câu sau.',
    examples: [
      { zh: '连专业翻译都要经常查词典，何况我们这些初学者呢？', pinyin: 'Lián zhuānyè fānyì dōu yào jīngcháng chá cídiǎn, hékuàng wǒmen zhèxiē chūxuézhě ne?', vi: 'Ngay cả phiên dịch viên chuyên nghiệp còn phải tra từ điển thường xuyên, huống chi người mới học như chúng ta?', blank_target: '何况', tokens: ['连', '专业', '翻译', '都要', '经常', '查词典', '，', '何况', '我们', '这些', '初学者', '呢', '？'] },
      { zh: '每天只学十分钟都会有收获，何况你这么专注地练习呢！', pinyin: 'Měitiān zhǐ xué shí fēnzhōng dōu huì yǒu shōuhuò, hékuàng nǐ zhème zhuānzhù de liànxí ne!', vi: 'Mỗi ngày chỉ học 10 phút thôi cũng có thành quả rồi, huống hồ bạn luyện tập tập trung thế này!', blank_target: '何况', tokens: ['每天', '只学', '十分钟', '都会', '有收获', '，', '何况', '你', '这么', '专注地', '练习', '呢', '！'] }
    ]
  }
];

const HSK4_DICTATION = [
  { hsk_level: 4, lesson: 1, topic: 'Tính cách', hanzi: '王老师不仅经验丰富，而且讲课非常幽默。', pinyin: 'Wáng lǎoshī bùjǐn jīngyàn fēngfù, érqiě jiǎngkè fēicháng yōumò.', meaning_vi: 'Thầy Vương không chỉ kinh nghiệm phong phú mà giảng bài còn rất hài hước.' },
  { hsk_level: 4, lesson: 2, topic: 'Trách nhiệm', hanzi: '无论在哪个岗位工作，都要有强烈的责任心。', pinyin: 'Wúlùn zài nǎge gǎngwèi gōngzuò, dōu yào yǒu qiángliè de zérènxīn.', meaning_vi: 'Bất kể làm việc ở vị trí nào, đều phải có tinh thần trách nhiệm cao.' },
  { hsk_level: 4, lesson: 3, topic: 'Phỏng vấn', hanzi: '这家公司明天上午招聘，主要看重实际能力。', pinyin: 'Zhè jiā gōngsī míngtiān shàngwǔ zhāopìn, zhǔyào kànzhòng shíjì nénglì.', meaning_vi: 'Công ty này sáng mai tuyển dụng, chủ yếu coi trọng năng lực thực tế.' },
  { hsk_level: 4, lesson: 4, topic: 'Trung thực', hanzi: '即使犯了错误，我们也要诚实面对，不要找借口。', pinyin: 'Jíshǐ fàn le cuòwù, wǒmen yě yào chéngshí miànduì, búyào zhǎo jièkǒu.', meaning_vi: 'Cho dù mắc lỗi, chúng ta cũng phải đối diện trung thực, đừng tìm cớ.' },
  { hsk_level: 4, lesson: 4, topic: 'Động viên', hanzi: '家人和朋友的鼓励让我变得越来越勇敢。', pinyin: 'Jiārén hé péngyou de gǔlì ràng wǒ biàn de yuèláiyuè yǒnggǎn.', meaning_vi: 'Sự khích lệ của gia đình và bạn bè khiến tôi ngày càng dũng cảm hơn.' },
  { hsk_level: 4, lesson: 5, topic: 'Thói quen', hanzi: '既然决定学中文，就要养成每天听写的好习惯。', pinyin: 'Jìrán juédìng xué Zhōngwén, jiù yào yǎngchéng měitiān tīngxiě de hǎo xíguàn.', meaning_vi: 'Đã quyết định học tiếng Trung thì phải rèn thói quen nghe chép mỗi ngày.' },
  { hsk_level: 4, lesson: 5, topic: 'Giảm stress', hanzi: '适当的体育锻炼能够有效减轻工作带来的压力。', pinyin: 'Shìdàng de tǐyù duànliàn nénggòu yǒuxiào jiǎnqīng gōngzuò dàilái de yālì.', meaning_vi: 'Tập thể thao hợp lý có thể giảm nhẹ hiệu quả áp lực do công việc mang lại.' },
  { hsk_level: 4, lesson: 6, topic: 'Môi trường', hanzi: '为了保护自然环境，请大家节约用水并减少塑料袋。', pinyin: 'Wèile bǎohù zìrán huánjìng, qǐng dàjiā jiéyuē yòngshuǐ bìng jiǎnshǎo sùliàodài.', meaning_vi: 'Để bảo vệ môi trường tự nhiên, hãy tiết kiệm nước và hạn chế túi ni-lông.' },
  { hsk_level: 4, lesson: 7, topic: 'Kiên trì', hanzi: '在学习的道路上，坚持往往比聪明更接近成功。', pinyin: 'Zài xuéxí de dàolù shàng, jiānchí wǎngwǎng bǐ cōngming gèng jiējìn chénggōng.', meaning_vi: 'Trên con đường học tập, sự kiên trì thường đến gần thành công hơn là thông minh.' },
  { hsk_level: 4, lesson: 7, topic: 'Thất bại', hanzi: '遇到一点儿困难就放弃，那永远无法获得收获。', pinyin: 'Yùdào yìdiǎnr kùnnan jiù fàngqì, nà yǒngyuǎn wúfǎ huòdé shōuhuò.', meaning_vi: 'Gặp chút khó khăn đã bỏ cuộc thì mãi mãi không thể đạt được thành quả.' },
  { hsk_level: 4, lesson: 8, topic: 'Giao tiếp', hanzi: '尊重与倾听是人与人之间良好沟通的基础。', pinyin: 'Zūnzhòng yǔ qīngtīng shì rén yǔ rén zhījiān liánghǎo gōutōng de jīchǔ.', meaning_vi: 'Tôn trọng và lắng nghe là nền tảng cho giao tiếp tốt giữa người với người.' },
  { hsk_level: 4, lesson: 8, topic: 'Thấu hiểu', hanzi: '只要站在对方的角度思考，大家就能互相理解。', pinyin: 'Zhǐyào zhàn zài duìfāng de jiǎodù sīkǎo, dàjiā jiù néng hùxiāng lǐjiě.', meaning_vi: 'Chỉ cần đứng từ góc độ đối phương suy nghĩ, mọi người sẽ hiểu nhau.' },
  { hsk_level: 4, lesson: 9, topic: 'Hiệu suất', hanzi: '合理安排每天的学习计划，能大大提高复习效率。', pinyin: 'Hélǐ ānpái měitiān de xuéxí jìhuà, néng dàdà tígāo fùxí xiàolǜ.', meaning_vi: 'Sắp xếp hợp lý kế hoạch học mỗi ngày giúp tăng mạnh hiệu suất ôn tập.' },
  { hsk_level: 4, lesson: 9, topic: 'Tích lũy', hanzi: '阅读中文文章不仅能积累生词，还能培养语感。', pinyin: 'Yuèdú Zhōngwén wénzhāng bùjǐn néng jīlěi shēngcí, hái néng péiyǎng yǔgǎn.', meaning_vi: 'Đọc bài viết tiếng Trung không chỉ tích lũy từ mới mà còn nuôi dưỡng cảm ngữ.' },
  { hsk_level: 4, lesson: 10, topic: 'Công nghệ', hanzi: '随着互联网和现代科技的发展，学习资源越来越丰富。', pinyin: 'Suízhe hùliánwǎng hé xiàndài kējì de fāzhǎn, xuéxí zīyuán yuèláiyuè fēngfù.', meaning_vi: 'Cùng với sự phát triển của Internet và công nghệ, tài nguyên học tập ngày càng phong phú.' },
  { hsk_level: 4, lesson: 10, topic: 'Phát âm', hanzi: '虽然刚开始发音不太标准，他却每天坚持对着录音练习。', pinyin: 'Suīrán gāng kāishǐ fāyīn bú tài biāozhǔn, tā què měitiān jiānchí duìzhe lùyīn liànxí.', meaning_vi: 'Tuy ban đầu phát âm chưa chuẩn lắm, anh ấy vẫn kiên trì luyện theo băng mỗi ngày.' },
  { hsk_level: 4, lesson: 10, topic: 'Phương pháp', hanzi: '间隔重复是一种既科学又适合记忆单词的方法。', pinyin: 'Jiàngé chóngfù shì yì zhǒng jì kēxué yòu shìhé jìyì dāncí de fāngfǎ.', meaning_vi: 'Lặp lại ngắt quãng là phương pháp vừa khoa học vừa phù hợp để nhớ từ vựng.' },
  { hsk_level: 4, lesson: 10, topic: 'Ấn tượng', hanzi: '中国人民的热情与美食给我留下了深刻的印象。', pinyin: 'Zhōngguó rénmín de rèqíng yǔ měishí gěi wǒ liúxià le shēnkè de yìnxiàng.', meaning_vi: 'Sự nhiệt tình của người dân và ẩm thực Trung Quốc để lại cho tôi ấn tượng sâu sắc.' },
  { hsk_level: 4, lesson: 10, topic: 'Thái độ', hanzi: '保持积极的学习态度，三个月后你会看到明显的变化。', pinyin: 'Bǎochí jījí de xuéxí tàidu, sān gè yuè hòu nǐ huì kàndào míngxiǎn de biànhuà.', meaning_vi: 'Giữ thái độ học tập tích cực, sau ba tháng bạn sẽ thấy thay đổi rõ rệt.' },
  { hsk_level: 4, lesson: 10, topic: 'Quá trình', hanzi: '认真听好每一个声调，否则很容易写错同音字。', pinyin: 'Rènzhēn tīnghǎo měi yí gè shēngdiào, fǒuzé hěn róngyì xiěcuò tóngyīnzì.', meaning_vi: 'Nghe kỹ từng thanh điệu, nếu không rất dễ viết nhầm chữ đồng âm.' },
];

const HSK5_DICTATION = [
  { hsk_level: 5, lesson: 1, topic: 'Trân trọng', hanzi: '时间一去不复返，我们应当珍惜每一段专心学习的美好时光。', pinyin: 'Shíjiān yíqù bú fùfǎn, wǒmen yīngdāng zhēnxī měi yí duàn zhuānxīn xuéxí de měihǎo shíguāng.', meaning_vi: 'Thời gian một đi không trở lại, chúng ta nên trân trọng từng khoảng thời gian tập trung học tập.' },
  { hsk_level: 5, lesson: 2, topic: 'Tư duy', hanzi: '教授的这番分析给了我很大的启发，让我学会了独立思考。', pinyin: 'Jiàoshòu de zhè fān fēnxī gěi le wǒ hěn dà de qǐfā, ràng wǒ xuéhuì le dúlì sīkǎo.', meaning_vi: 'Phân tích này của giáo sư gợi mở cho tôi rất nhiều, giúp tôi học được cách tư duy độc lập.' },
  { hsk_level: 5, lesson: 3, topic: 'Xu hướng', hanzi: '将人工智能与语言教育结合起来，已成为当代不可逆转的趋势。', pinyin: 'Jiāng réngōng zhìnéng yǔ yǔyán jiàoyù jiéhé qǐlái, yǐ chéngwéi dāngdài bùkě nìzhuǎn de qūshì.', meaning_vi: 'Kết hợp trí tuệ nhân tạo với giáo dục ngôn ngữ đã trở thành xu thế không thể đảo ngược.' },
  { hsk_level: 5, lesson: 4, topic: 'Cân bằng', hanzi: '对现代职场人而言，如何在忙碌的工作与健康生活之间保持平衡至关重要。', pinyin: 'Duì xiàndài zhíchǎngrén éryán, rúhé zài mánglù de gōngzuò yǔ jiànkāng shēnghuó zhījiān bǎochí pínghéng zhìguān zhòngyào.', meaning_vi: 'Đối với người đi làm hiện đại, cân bằng giữa công việc bận rộn và đời sống lành mạnh cực kỳ quan trọng.' },
  { hsk_level: 5, lesson: 5, topic: 'Tiếp thu', hanzi: '只有把单词放进真实文章里去体会，才能真正吸收其细微含义。', pinyin: 'Zhǐyǒu bǎ dāncí fàngjìn zhēnshí wénzhāng lǐ qù tǐhuì, cái néng zhēnzhèng xīshōu qí xìwēi hányì.', meaning_vi: 'Chỉ khi đặt từ vựng vào bài đọc thực tế để cảm nhận mới thực sự tiếp thu được sắc thái tinh tế.' },
  { hsk_level: 5, lesson: 5, topic: 'Khắc phục', hanzi: '他克服了最初的畏难情绪，从而在半年内突破了口语表达瓶颈。', pinyin: 'Tā kèfú le zuìchū de wèinán qíngxù, cóng’ér zài bànnián nèi tūpò le kǒuyǔ biǎodá píngjǐng.', meaning_vi: 'Anh ấy khắc phục tâm lý ngại khó ban đầu, từ đó vượt qua nút thắt giao tiếp trong nửa năm.' },
  { hsk_level: 5, lesson: 6, topic: 'Xã hội số', hanzi: '由于移动支付高度普及，人们出门甚至不再需要携带现金。', pinyin: 'Yóuyú yídòng zhīfù gàodù pǔjí, rénmen chūmén shènzhì bú zài xūyào xiédài xiànjīn.', meaning_vi: 'Do thanh toán di động phổ cập rộng rãi, ra ngoài mọi người thậm chí không cần mang tiền mặt.' },
  { hsk_level: 5, lesson: 7, topic: 'Đổi mới', hanzi: '无论是传统企业还是科技公司，不断创新才是保持竞争力的核心。', pinyin: 'Wúlùn shì chuántǒng qǐyè háishi kējì gōngsī, búduàn chuàngxīn cái shì bǎochí jìngzhēnglì de héxīn.', meaning_vi: 'Dù là doanh nghiệp truyền thống hay công ty công nghệ, đổi mới không ngừng mới là cốt lõi cạnh tranh.' },
  { hsk_level: 5, lesson: 8, topic: 'Đọc báo', hanzi: '坚持阅读中文新闻报道，有助于我们从全新视角了解社会热点。', pinyin: 'Jiānchí yuèdú Zhōngwén xīnwén bàodào, yǒuzhùyú wǒmen cóng quánxīn shìjiǎo liǎojiě shèhuì rèdiǎn.', meaning_vi: 'Kiên trì đọc bản tin tiếng Trung giúp chúng ta hiểu các điểm nóng xã hội từ góc nhìn mới.' },
  { hsk_level: 5, lesson: 9, topic: 'Cấu trúc', hanzi: '之所以这段话非常有说服力，是因为它逻辑严密且数据充分。', pinyin: 'Zhīsuǒyǐ zhè duàn huà fēicháng yǒu shuōfúlì, shì yīnwèi tā luóji yánmì qiě shùjù chōngfèn.', meaning_vi: 'Đoạn văn này có sức thuyết phục lớn là bởi logic chặt chẽ và số liệu đầy đủ.' },
  { hsk_level: 5, lesson: 9, topic: 'Tận dụng', hanzi: '我们要充分利用每天的零碎时间来巩固已经学过的核心词汇。', pinyin: 'Wǒmen yào chōngfèn lìyòng měitiān de língsuì shíjiān lái gǒnggù yǐjīng xuéguò de héxīn cíhuì.', meaning_vi: 'Chúng ta cần tận dụng tối đa thời gian rảnh rỗi mỗi ngày để củng cố từ vựng cốt lõi đã học.' },
  { hsk_level: 5, lesson: 10, topic: 'Phát âm', hanzi: '通过录音回放对比原声，我逐渐完善了自己的语音语调与说话节奏。', pinyin: 'Tōngguò lùyīn huífàng duìbǐ yuánshēng, wǒ zhújiàn wánshàn le zìjǐ de yǔyīn yǔdiào yǔ shuōhuà jiézòu.', meaning_vi: 'Nhờ nghe lại bản ghi âm đối chiếu giọng gốc, tôi dần hoàn thiện phát âm, ngữ điệu và nhịp nói.' },
  { hsk_level: 5, lesson: 10, topic: 'Chuẩn bản xứ', hanzi: '掌握地道的语法结构，能让你的中文表达听起来流畅而自然。', pinyin: 'Zhǎngwò dìdào de yǔfǎ jiégòu, néng ràng nǐ de Zhōngwén biǎodá tīng qǐlái liúchàng ér zìrán.', meaning_vi: 'Nắm vững cấu trúc ngữ pháp chuẩn bản xứ giúp diễn đạt tiếng Trung trôi chảy và tự nhiên.' },
  { hsk_level: 5, lesson: 11, topic: 'Chìa khóa', hanzi: '阅读长文章的关键在于抓住中心论点，而不必纠结每个生僻词。', pinyin: 'Yuèdú cháng wénzhāng de guānjiàn zàiyú zhuāzhù zhōngxīn lùndiǎn, ér búbì jiūjié měi gè shēngpì cí.', meaning_vi: 'Chìa khóa đọc bài dài nằm ở nắm luận điểm trung tâm chứ không cần mắc kẹt ở từng từ hiếm.' },
  { hsk_level: 5, lesson: 11, topic: 'Ghi chép', hanzi: '养成随时记录好句子的习惯，时间长了写作水平自然会有显著提升。', pinyin: 'Yǎngchéng suíshí jìlù hǎo jùzi de xíguàn, shíjiān cháng le xiězuò shuǐpíng zìrán huì yǒu xiǎnzhù tíshēng.', meaning_vi: 'Rèn thói quen ghi lại câu hay mọi lúc, lâu dần trình độ viết tự nhiên sẽ nâng cao rõ rệt.' },
  { hsk_level: 5, lesson: 11, topic: 'Kiên định', hanzi: '学习外语从来没有捷径可走，秘诀在于科学重复与持续投入。', pinyin: 'Xuéxí wàiyǔ cónglái méiyǒu jiéjìng kě zǒu, mìjué zàiyú kēxué chóngfù yǔ chíxù tóurù.', meaning_vi: 'Học ngoại ngữ chưa từng có đường tắt, bí quyết nằm ở lặp lại khoa học và đầu tư bền bỉ.' },
  { hsk_level: 5, lesson: 12, topic: 'Thử thách', hanzi: '连母语者都要仔细琢磨的文学作品，何况正在学习中的我们呢？', pinyin: 'Lián mǔyǔzhě dōu yào zǐxì zuómo de wénxué zuòpǐn, hékuàng zhèngzài xuéxí zhōng de wǒmen ne?', meaning_vi: 'Ngay cả người bản xứ còn phải nghiền ngẫm tác phẩm văn học, huống chi người đang học như chúng ta?' },
  { hsk_level: 5, lesson: 12, topic: 'Tự chủ', hanzi: '现在的学生越来越善于利用网络资源，独立制定个性化的学习方案。', pinyin: 'Xiànzài de xuésheng yuèláiyuè shànyú lìyòng wǎngluò zīyuán, dúlì zhìdìng gèxìnghuà de xuéxí fāng’àn.', meaning_vi: 'Học sinh ngày nay ngày càng giỏi tận dụng tài nguyên mạng để tự lập kế hoạch học cá nhân hóa.' },
  { hsk_level: 5, lesson: 12, topic: 'Truyền thống', hanzi: '这座城市既保留了古老的传统文化，又充满了现代科技创新的活力。', pinyin: 'Zhè zuò chéngshì jì bǎoliú le gǔlǎo de chuántǒng wénhuà, yòu chōngmǎn le xiàndài kējì chuàngxīn de huólì.', meaning_vi: 'Thành phố này vừa lưu giữ văn hóa truyền thống lâu đời, vừa tràn đầy sức sống sáng tạo công nghệ.' },
  { hsk_level: 5, lesson: 12, topic: 'Thành tựu', hanzi: '当你能够独立听懂一整段中文新闻时，那种成就感将鼓励你走得更远。', pinyin: 'Dāng nǐ nénggòu dúlì tīngdǒng yì zhěng duàn Zhōngwén xīnwén shí, nà zhǒng chéngjiùgǎn jiāng gǔlì nǐ zǒu de gèng yuǎn.', meaning_vi: 'Khi bạn có thể tự mình nghe hiểu trọn vẹn một bản tin tiếng Trung, cảm giác thành tựu đó sẽ tiếp thêm động lực đi xa hơn.' },
];

module.exports = {
  vocab: uniqueVocab([...HSK4_VOCAB, ...HSK5_VOCAB]),
  grammar: [...HSK4_GRAMMAR, ...HSK5_GRAMMAR],
  dictation: [...HSK4_DICTATION, ...HSK5_DICTATION],
};
