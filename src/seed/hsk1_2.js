// Giáo trình chuẩn HSK 1 & HSK 2 - Từ vựng, Ngữ pháp & Câu Dictation

const HSK1_VOCAB = [
  // Bài 1-2
  { hanzi: '你好', pinyin: 'nǐ hǎo', meaning_vi: 'xin chào', pos: 'câu chào', hsk_level: 1, lesson: 1, example_zh: '你好，很高兴认识你！', example_pinyin: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ!', example_vi: 'Xin chào, rất vui được làm quen với bạn!' },
  { hanzi: '您', pinyin: 'nín', meaning_vi: 'ngài, ông, bà (kính trọng)', pos: 'đại từ', hsk_level: 1, lesson: 1, example_zh: '老师，您好！', example_pinyin: 'Lǎoshī, nín hǎo!', example_vi: 'Em chào thầy/cô ạ!' },
  { hanzi: '谢谢', pinyin: 'xièxie', meaning_vi: 'cảm ơn', pos: 'động từ', hsk_level: 1, lesson: 2, example_zh: '谢谢你的帮助。', example_pinyin: 'Xièxie nǐ de bāngzhù.', example_vi: 'Cảm ơn sự giúp đỡ của bạn.' },
  { hanzi: '不客气', pinyin: 'bú kèqi', meaning_vi: 'đừng khách sáo, không có gì', pos: 'cụm từ', hsk_level: 1, lesson: 2, example_zh: '不客气，这是我应该做的。', example_pinyin: 'Bú kèqi, zhè shì wǒ yīnggāi zuò de.', example_vi: 'Không có gì, đây là việc tôi nên làm.' },
  { hanzi: '对不起', pinyin: 'duìbuqǐ', meaning_vi: 'xin lỗi', pos: 'động từ', hsk_level: 1, lesson: 2, example_zh: '对不起，我来晚了。', example_pinyin: 'Duìbuqǐ, wǒ lái wǎn le.', example_vi: 'Xin lỗi, tôi đến muộn rồi.' },
  { hanzi: '没关系', pinyin: 'méi guānxi', meaning_vi: 'không sao đâu', pos: 'cụm từ', hsk_level: 1, lesson: 2, example_zh: '没关系，请坐吧。', example_pinyin: 'Méi guānxi, qǐng zuò ba.', example_vi: 'Không sao đâu, mời ngồi.' },
  { hanzi: '再见', pinyin: 'zàijiàn', meaning_vi: 'tạm biệt', pos: 'động từ', hsk_level: 1, lesson: 2, example_zh: '明天见，再见！', example_pinyin: 'Míngtiān jiàn, zàijiàn!', example_vi: 'Ngày mai gặp nhé, tạm biệt!' },
  // Bài 3
  { hanzi: '叫', pinyin: 'jiào', meaning_vi: 'tên là, gọi là', pos: 'động từ', hsk_level: 1, lesson: 3, example_zh: '我叫大卫。', example_pinyin: 'Wǒ jiào Dàwèi.', example_vi: 'Tôi tên là David.' },
  { hanzi: '什么', pinyin: 'shénme', meaning_vi: 'cái gì', pos: 'đại từ', hsk_level: 1, lesson: 3, example_zh: '你叫什么名字？', example_pinyin: 'Nǐ jiào shénme míngzi?', example_vi: 'Bạn tên là gì?' },
  { hanzi: '名字', pinyin: 'míngzi', meaning_vi: 'tên', pos: 'danh từ', hsk_level: 1, lesson: 3, example_zh: '他的名字很好听。', example_pinyin: 'Tā de míngzi hěn hǎotīng.', example_vi: 'Tên của anh ấy rất hay.' },
  { hanzi: '是', pinyin: 'shì', meaning_vi: 'là', pos: 'động từ', hsk_level: 1, lesson: 3, example_zh: '我是越南人。', example_pinyin: 'Wǒ shì Yuènánrén.', example_vi: 'Tôi là người Việt Nam.' },
  { hanzi: '老师', pinyin: 'lǎoshī', meaning_vi: 'giáo viên, thầy/cô giáo', pos: 'danh từ', hsk_level: 1, lesson: 3, example_zh: '王老师教我们汉语。', example_pinyin: 'Wáng lǎoshī jiāo wǒmen Hànyǔ.', example_vi: 'Thầy Vương dạy chúng tôi tiếng Hán.' },
  { hanzi: '学生', pinyin: 'xuésheng', meaning_vi: 'học sinh, sinh viên', pos: 'danh từ', hsk_level: 1, lesson: 3, example_zh: '我是大学学生。', example_pinyin: 'Wǒ shì dàxué xuésheng.', example_vi: 'Tôi là sinh viên đại học.' },
  { hanzi: '人', pinyin: 'rén', meaning_vi: 'người', pos: 'danh từ', hsk_level: 1, lesson: 3, example_zh: '教室里有很多人。', example_pinyin: 'Jiàoshì lǐ yǒu hěn duō rén.', example_vi: 'Trong phòng học có rất nhiều người.' },
  { hanzi: '中国', pinyin: 'Zhōngguó', meaning_vi: 'Trung Quốc', pos: 'danh từ riêng', hsk_level: 1, lesson: 3, example_zh: '我想去中国留学。', example_pinyin: 'Wǒ xiǎng qù Zhōngguó liúxué.', example_vi: 'Tôi muốn đi Trung Quốc du học.' },
  // Bài 4
  { hanzi: '她', pinyin: 'tā', meaning_vi: 'cô ấy, bà ấy', pos: 'đại từ', hsk_level: 1, lesson: 4, example_zh: '她是我的汉语老师。', example_pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.', example_vi: 'Cô ấy là giáo viên tiếng Hán của tôi.' },
  { hanzi: '谁', pinyin: 'shéi', meaning_vi: 'ai', pos: 'đại từ', hsk_level: 1, lesson: 4, example_zh: '那个人是谁？', example_pinyin: 'Nàge rén shì shéi?', example_vi: 'Người kia là ai vậy?' },
  { hanzi: '同学', pinyin: 'tóngxué', meaning_vi: 'bạn học', pos: 'danh từ', hsk_level: 1, lesson: 4, example_zh: '他是我高中同学。', example_pinyin: 'Tā shì wǒ gāozhōng tóngxué.', example_vi: 'Cậu ấy là bạn học cấp ba của tôi.' },
  { hanzi: '朋友', pinyin: 'péngyou', meaning_vi: 'bạn bè', pos: 'danh từ', hsk_level: 1, lesson: 4, example_zh: '李明是我的好朋友。', example_pinyin: 'Lǐ Míng shì wǒ de hǎo péngyou.', example_vi: 'Lý Minh là bạn thân của tôi.' },
  { hanzi: '哪', pinyin: 'nǎ', meaning_vi: 'nào', pos: 'đại từ', hsk_level: 1, lesson: 4, example_zh: '你是哪国人？', example_pinyin: 'Nǐ shì nǎ guó rén?', example_vi: 'Bạn là người nước nào?' },
  // Bài 5
  { hanzi: '家', pinyin: 'jiā', meaning_vi: 'nhà, gia đình', pos: 'danh từ', hsk_level: 1, lesson: 5, example_zh: '我家有四口人。', example_pinyin: 'Wǒ jiā yǒu sì kǒu rén.', example_vi: 'Nhà tôi có bốn người.' },
  { hanzi: '有', pinyin: 'yǒu', meaning_vi: 'có', pos: 'động từ', hsk_level: 1, lesson: 5, example_zh: '我有一本汉语书。', example_pinyin: 'Wǒ yǒu yì běn Hànyǔ shū.', example_vi: 'Tôi có một cuốn sách tiếng Hán.' },
  { hanzi: '女儿', pinyin: 'nǚ’ér', meaning_vi: 'con gái', pos: 'danh từ', hsk_level: 1, lesson: 5, example_zh: '她的女儿今年五岁。', example_pinyin: 'Tā de nǚ’ér jīnnián wǔ suì.', example_vi: 'Con gái cô ấy năm nay năm tuổi.' },
  { hanzi: '几', pinyin: 'jǐ', meaning_vi: 'mấy (hỏi số ít)', pos: 'đại từ', hsk_level: 1, lesson: 5, example_zh: '你家有几口人？', example_pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', example_vi: 'Nhà bạn có mấy người?' },
  { hanzi: '岁', pinyin: 'suì', meaning_vi: 'tuổi', pos: 'lượng từ', hsk_level: 1, lesson: 5, example_zh: '我今年二十岁。', example_pinyin: 'Wǒ jīnnián èrshí suì.', example_vi: 'Năm nay tôi hai mươi tuổi.' },
  { hanzi: '今年', pinyin: 'jīnnián', meaning_vi: 'năm nay', pos: 'danh từ', hsk_level: 1, lesson: 5, example_zh: '今年我学习汉语。', example_pinyin: 'Jīnnián wǒ xuéxí Hànyǔ.', example_vi: 'Năm nay tôi học tiếng Hán.' },
  // Bài 6
  { hanzi: '会', pinyin: 'huì', meaning_vi: 'biết (kỹ năng), sẽ', pos: 'động từ năng nguyện', hsk_level: 1, lesson: 6, example_zh: '我会说一点儿汉语。', example_pinyin: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', example_vi: 'Tôi biết nói một chút tiếng Hán.' },
  { hanzi: '说', pinyin: 'shuō', meaning_vi: 'nói', pos: 'động từ', hsk_level: 1, lesson: 6, example_zh: '请再说一遍。', example_pinyin: 'Qǐng zài shuō yí biàn.', example_vi: 'Xin hãy nói lại một lần nữa.' },
  { hanzi: '汉语', pinyin: 'Hànyǔ', meaning_vi: 'tiếng Hán, tiếng Trung', pos: 'danh từ', hsk_level: 1, lesson: 6, example_zh: '汉语很有意思。', example_pinyin: 'Hànyǔ hěn yǒu yìsi.', example_vi: 'Tiếng Hán rất thú vị.' },
  { hanzi: '菜', pinyin: 'cài', meaning_vi: 'món ăn, rau', pos: 'danh từ', hsk_level: 1, lesson: 6, example_zh: '中国菜很好吃。', example_pinyin: 'Zhōngguó cài hěn hǎochī.', example_vi: 'Món ăn Trung Quốc rất ngon.' },
  { hanzi: '做', pinyin: 'zuò', meaning_vi: 'làm, nấu', pos: 'động từ', hsk_level: 1, lesson: 6, example_zh: '妈妈会做越南菜。', example_pinyin: 'Māma huì zuò Yuènán cài.', example_vi: 'Mẹ biết nấu món Việt Nam.' },
  { hanzi: '写', pinyin: 'xiě', meaning_vi: 'viết', pos: 'động từ', hsk_level: 1, lesson: 6, example_zh: '我会写汉字。', example_pinyin: 'Wǒ huì xiě Hànzì.', example_vi: 'Tôi biết viết chữ Hán.' },
  { hanzi: '汉字', pinyin: 'Hànzì', meaning_vi: 'chữ Hán', pos: 'danh từ', hsk_level: 1, lesson: 6, example_zh: '这个汉字怎么写？', example_pinyin: 'Zhège Hànzì zěnme xiě?', example_vi: 'Chữ Hán này viết như thế nào?' },
  // Bài 7
  { hanzi: '今天', pinyin: 'jīntiān', meaning_vi: 'hôm nay', pos: 'danh từ', hsk_level: 1, lesson: 7, example_zh: '今天天气很好。', example_pinyin: 'Jīntiān tiānqì hěn hǎo.', example_vi: 'Hôm nay thời tiết rất đẹp.' },
  { hanzi: '明天', pinyin: 'míngtiān', meaning_vi: 'ngày mai', pos: 'danh từ', hsk_level: 1, lesson: 7, example_zh: '明天是星期六。', example_pinyin: 'Míngtiān shì xīngqīliù.', example_vi: 'Ngày mai là thứ Bảy.' },
  { hanzi: '去', pinyin: 'qù', meaning_vi: 'đi', pos: 'động từ', hsk_level: 1, lesson: 7, example_zh: '下午我去学校。', example_pinyin: 'Xiàwǔ wǒ qù xuéxiào.', example_vi: 'Buổi chiều tôi đi đến trường.' },
  { hanzi: '学校', pinyin: 'xuéxiào', meaning_vi: 'trường học', pos: 'danh từ', hsk_level: 1, lesson: 7, example_zh: '我们学校很大。', example_pinyin: 'Wǒmen xuéxiào hěn dà.', example_vi: 'Trường học của chúng tôi rất lớn.' },
  { hanzi: '看', pinyin: 'kàn', meaning_vi: 'xem, đọc, nhìn', pos: 'động từ', hsk_level: 1, lesson: 7, example_zh: '我喜欢看书。', example_pinyin: 'Wǒ xǐhuan kàn shū.', example_vi: 'Tôi thích đọc sách.' },
  { hanzi: '书', pinyin: 'shū', meaning_vi: 'sách', pos: 'danh từ', hsk_level: 1, lesson: 7, example_zh: '桌子上有一本书。', example_pinyin: 'Zhuōzi shàng yǒu yì běn shū.', example_vi: 'Trên bàn có một quyển sách.' },
  // Bài 8
  { hanzi: '想', pinyin: 'xiǎng', meaning_vi: 'muốn, nhớ, nghĩ', pos: 'động từ', hsk_level: 1, lesson: 8, example_zh: '我想喝茶。', example_pinyin: 'Wǒ xiǎng hē chá.', example_vi: 'Tôi muốn uống trà.' },
  { hanzi: '喝', pinyin: 'hē', meaning_vi: 'uống', pos: 'động từ', hsk_level: 1, lesson: 8, example_zh: '你喝水还是喝茶？', example_pinyin: 'Nǐ hē shuǐ háishi hē chá?', example_vi: 'Bạn uống nước hay uống trà?' },
  { hanzi: '茶', pinyin: 'chá', meaning_vi: 'trà', pos: 'danh từ', hsk_level: 1, lesson: 8, example_zh: '爸爸喜欢喝中国茶。', example_pinyin: 'Bàba xǐhuan hē Zhōngguó chá.', example_vi: 'Bố thích uống trà Trung Quốc.' },
  { hanzi: '吃', pinyin: 'chī', meaning_vi: 'ăn', pos: 'động từ', hsk_level: 1, lesson: 8, example_zh: '你想吃米饭吗？', example_pinyin: 'Nǐ xiǎng chī mǐfàn ma?', example_vi: 'Bạn muốn ăn cơm không?' },
  { hanzi: '米饭', pinyin: 'mǐfàn', meaning_vi: 'cơm trắng', pos: 'danh từ', hsk_level: 1, lesson: 8, example_zh: '中午我们吃米饭。', example_pinyin: 'Zhōngwǔ wǒmen chī mǐfàn.', example_vi: 'Buổi trưa chúng tôi ăn cơm.' },
  { hanzi: '买', pinyin: 'mǎi', meaning_vi: 'mua', pos: 'động từ', hsk_level: 1, lesson: 8, example_zh: '我想买一个杯子。', example_pinyin: 'Wǒ xiǎng mǎi yí gè bēizi.', example_vi: 'Tôi muốn mua một cái cốc.' },
  { hanzi: '多少钱', pinyin: 'duōshao qián', meaning_vi: 'bao nhiêu tiền', pos: 'cụm từ', hsk_level: 1, lesson: 8, example_zh: '这个苹果多少钱？', example_pinyin: 'Zhège píngguǒ duōshao qián?', example_vi: 'Quả táo này bao nhiêu tiền?' },
  // Bài 9
  { hanzi: '在', pinyin: 'zài', meaning_vi: 'ở, đang', pos: 'động từ/giới từ', hsk_level: 1, lesson: 9, example_zh: '小猫在椅子下面。', example_pinyin: 'Xiǎomāo zài yǐzi xiàmiàn.', example_vi: 'Con mèo nhỏ ở dưới ghế.' },
  { hanzi: '哪儿', pinyin: 'nǎr', meaning_vi: 'ở đâu', pos: 'đại từ', hsk_level: 1, lesson: 9, example_zh: '你去哪儿？', example_pinyin: 'Nǐ qù nǎr?', example_vi: 'Bạn đi đâu thế?' },
  { hanzi: '工作', pinyin: 'gōngzuò', meaning_vi: 'làm việc, công việc', pos: 'động từ/danh từ', hsk_level: 1, lesson: 9, example_zh: '他在医院工作。', example_pinyin: 'Tā zài yīyuàn gōngzuò.', example_vi: 'Anh ấy làm việc ở bệnh viện.' },
  { hanzi: '医院', pinyin: 'yīyuàn', meaning_vi: 'bệnh viện', pos: 'danh từ', hsk_level: 1, lesson: 9, example_zh: '姐姐是医院的医生。', example_pinyin: 'Jiějie shì yīyuàn de yīshēng.', example_vi: 'Chị gái là bác sĩ của bệnh viện.' },
  { hanzi: '医生', pinyin: 'yīshēng', meaning_vi: 'bác sĩ', pos: 'danh từ', hsk_level: 1, lesson: 9, example_zh: '李医生很关心病人。', example_pinyin: 'Lǐ yīshēng hěn guānxīn bìngrén.', example_vi: 'Bác sĩ Lý rất quan tâm bệnh nhân.' },
  { hanzi: '桌子', pinyin: 'zhuōzi', meaning_vi: 'cái bàn', pos: 'danh từ', hsk_level: 1, lesson: 9, example_zh: '桌子上有一个电脑。', example_pinyin: 'Zhuōzi shàng yǒu yí gè diànnǎo.', example_vi: 'Trên bàn có một chiếc máy tính.' },
  { hanzi: '电脑', pinyin: 'diànnǎo', meaning_vi: 'máy tính', pos: 'danh từ', hsk_level: 1, lesson: 9, example_zh: '我用电脑学习中文。', example_pinyin: 'Wǒ yòng diànnǎo xuéxí Zhōngwén.', example_vi: 'Tôi dùng máy tính học tiếng Trung.' },
  // Bài 10
  { hanzi: '现在', pinyin: 'xiànzài', meaning_vi: 'bây giờ', pos: 'danh từ', hsk_level: 1, lesson: 10, example_zh: '现在几点了？', example_pinyin: 'Xiànzài jǐ diǎn le?', example_vi: 'Bây giờ là mấy giờ rồi?' },
  { hanzi: '点', pinyin: 'diǎn', meaning_vi: 'giờ, gọi món, một chút', pos: 'lượng từ/động từ', hsk_level: 1, lesson: 10, example_zh: '现在上午九点。', example_pinyin: 'Xiànzài shàngwǔ jiǔ diǎn.', example_vi: 'Bây giờ là 9 giờ sáng.' },
  { hanzi: '天气', pinyin: 'tiānqì', meaning_vi: 'thời tiết', pos: 'danh từ', hsk_level: 1, lesson: 10, example_zh: '北京的天气很冷。', example_pinyin: 'Běijīng de tiānqì hěn lěng.', example_vi: 'Thời tiết Bắc Kinh rất lạnh.' },
  { hanzi: '喜欢', pinyin: 'xǐhuan', meaning_vi: 'thích', pos: 'động từ', hsk_level: 1, lesson: 10, example_zh: '我非常喜欢学习汉语。', example_pinyin: 'Wǒ fēicháng xǐhuan xuéxí Hànyǔ.', example_vi: 'Tôi vô cùng thích học tiếng Hán.' },
  { hanzi: '高兴', pinyin: 'gāoxìng', meaning_vi: 'vui mừng', pos: 'tính từ', hsk_level: 1, lesson: 10, example_zh: '今天我很高兴。', example_pinyin: 'Jīntiān wǒ hěn gāoxìng.', example_vi: 'Hôm nay tôi rất vui.' },
  { hanzi: '学习', pinyin: 'xuéxí', meaning_vi: 'học tập', pos: 'động từ', hsk_level: 1, lesson: 10, example_zh: '我每天学习一个小时。', example_pinyin: 'Wǒ měitiān xuéxí yí gè xiǎoshí.', example_vi: 'Mỗi ngày tôi học một tiếng.' },
  { hanzi: '打电话', pinyin: 'dǎ diànhuà', meaning_vi: 'gọi điện thoại', pos: 'động từ', hsk_level: 1, lesson: 10, example_zh: '我在给妈妈打电话。', example_pinyin: 'Wǒ zài gěi māma dǎ diànhuà.', example_vi: 'Tôi đang gọi điện cho mẹ.' },
];

const HSK2_VOCAB = [
  // Bài 1-2
  { hanzi: '旅游', pinyin: 'lǚyóu', meaning_vi: 'du lịch', pos: 'động từ', hsk_level: 2, lesson: 1, example_zh: '我九月去北京旅游。', example_pinyin: 'Wǒ jiǔyuè qù Běijīng lǚyóu.', example_vi: 'Tháng 9 tôi đi Bắc Kinh du lịch.' },
  { hanzi: '觉得', pinyin: 'juéde', meaning_vi: 'cảm thấy, cho rằng', pos: 'động từ', hsk_level: 2, lesson: 1, example_zh: '我觉得这个电影不错。', example_pinyin: 'Wǒ juéde zhège diànyǐng búcuò.', example_vi: 'Tôi thấy bộ phim này khá hay.' },
  { hanzi: '最', pinyin: 'zuì', meaning_vi: 'nhất', pos: 'phó từ', hsk_level: 2, lesson: 1, example_zh: '我最喜欢喝绿茶。', example_pinyin: 'Wǒ zuì xǐhuan hē lǜchá.', example_vi: 'Tôi thích uống trà xanh nhất.' },
  { hanzi: '运动', pinyin: 'yùndòng', meaning_vi: 'vận động, thể thao', pos: 'động từ/danh từ', hsk_level: 2, lesson: 1, example_zh: '每天早上我都去运动。', example_pinyin: 'Měitiān zǎoshang wǒ dōu qù yùndòng.', example_vi: 'Mỗi sáng tôi đều đi tập thể dục.' },
  { hanzi: '生病', pinyin: 'shēngbìng', meaning_vi: 'bị ốm, đổ bệnh', pos: 'động từ', hsk_level: 2, lesson: 2, example_zh: '他昨天生病了。', example_pinyin: 'Tā zuótiān shēngbìng le.', example_vi: 'Hôm qua anh ấy bị ốm rồi.' },
  { hanzi: '身体', pinyin: 'shēntǐ', meaning_vi: 'cơ thể, sức khỏe', pos: 'danh từ', hsk_level: 2, lesson: 2, example_zh: '你要多注意身体。', example_pinyin: 'Nǐ yào duō zhùyì shēntǐ.', example_vi: 'Bạn cần chú ý sức khỏe nhiều hơn.' },
  { hanzi: '起床', pinyin: 'qǐchuáng', meaning_vi: 'thức dậy, ra khỏi giường', pos: 'động từ', hsk_level: 2, lesson: 2, example_zh: '我每天六点起床。', example_pinyin: 'Wǒ měitiān liù diǎn qǐchuáng.', example_vi: 'Mỗi ngày tôi dậy lúc 6 giờ.' },
  { hanzi: '吃药', pinyin: 'chī yào', meaning_vi: 'uống thuốc', pos: 'cụm động từ', hsk_level: 2, lesson: 2, example_zh: '生病了要按时吃药。', example_pinyin: 'Shēngbìng le yào ànshí chī yào.', example_vi: 'Bị ốm rồi phải uống thuốc đúng giờ.' },
  { hanzi: '休息', pinyin: 'xiūxi', meaning_vi: 'nghỉ ngơi', pos: 'động từ', hsk_level: 2, lesson: 2, example_zh: '你太累了，休息一下吧。', example_pinyin: 'Nǐ tài lèi le, xiūxi yíxià ba.', example_vi: 'Bạn mệt quá rồi, nghỉ ngơi một chút đi.' },
  // Bài 3-4
  { hanzi: '手表', pinyin: 'shǒubiǎo', meaning_vi: 'đồng hồ đeo tay', pos: 'danh từ', hsk_level: 2, lesson: 3, example_zh: '这块手表是我爸爸送的。', example_pinyin: 'Zhè kuài shǒubiǎo shì wǒ bàba sòng de.', example_vi: 'Chiếc đồng hồ này là bố tôi tặng.' },
  { hanzi: '报纸', pinyin: 'bàozhǐ', meaning_vi: 'báo giấy', pos: 'danh từ', hsk_level: 2, lesson: 3, example_zh: '爷爷喜欢早上看报纸。', example_pinyin: 'Yéye xǐhuan zǎoshang kàn bàozhǐ.', example_vi: 'Ông nội thích đọc báo vào buổi sáng.' },
  { hanzi: '便宜', pinyin: 'piányi', meaning_vi: 'rẻ', pos: 'tính từ', hsk_level: 2, lesson: 3, example_zh: '这件衣服很便宜。', example_pinyin: 'Zhè jiàn yīfu hěn piányi.', example_vi: 'Chiếc áo này rất rẻ.' },
  { hanzi: '颜色', pinyin: 'yánsè', meaning_vi: 'màu sắc', pos: 'danh từ', hsk_level: 2, lesson: 3, example_zh: '你喜欢什么颜色？', example_pinyin: 'Nǐ xǐhuan shénme yánsè?', example_vi: 'Bạn thích màu gì?' },
  { hanzi: '生日', pinyin: 'shēngrì', meaning_vi: 'sinh nhật', pos: 'danh từ', hsk_level: 2, lesson: 4, example_zh: '祝你生日快乐！', example_pinyin: 'Zhù nǐ shēngrì kuàilè!', example_vi: 'Chúc bạn sinh nhật vui vẻ!' },
  { hanzi: '快乐', pinyin: 'kuàilè', meaning_vi: 'vui vẻ, hạnh phúc', pos: 'tính từ', hsk_level: 2, lesson: 4, example_zh: '祝大家周末快乐。', example_pinyin: 'Zhù dàjiā zhōumò kuàilè.', example_vi: 'Chúc mọi người cuối tuần vui vẻ.' },
  { hanzi: '帮忙', pinyin: 'bāngmáng', meaning_vi: 'giúp đỡ', pos: 'động từ', hsk_level: 2, lesson: 4, example_zh: '请过来帮个忙。', example_pinyin: 'Qǐng guòlái bāng gè máng.', example_vi: 'Xin hãy qua đây giúp một tay.' },
  { hanzi: '介绍', pinyin: 'jièshào', meaning_vi: 'giới thiệu', pos: 'động từ', hsk_level: 2, lesson: 4, example_zh: '我来介绍一下我的朋友。', example_pinyin: 'Wǒ lái jièshào yíxià wǒ de péngyou.', example_vi: 'Để tôi giới thiệu bạn của tôi.' },
  // Bài 5-6
  { hanzi: '准备', pinyin: 'zhǔnbèi', meaning_vi: 'chuẩn bị', pos: 'động từ', hsk_level: 2, lesson: 5, example_zh: '我在准备明天的考试。', example_pinyin: 'Wǒ zài zhǔnbèi míngtiān de kǎoshì.', example_vi: 'Tôi đang chuẩn bị cho kỳ thi ngày mai.' },
  { hanzi: '考试', pinyin: 'kǎoshì', meaning_vi: 'thi cử, bài thi', pos: 'động từ/danh từ', hsk_level: 2, lesson: 5, example_zh: '下个月我要考HSK二级。', example_pinyin: 'Xià gè yuè wǒ yào kǎo HSK èr jí.', example_vi: 'Tháng sau tôi phải thi HSK cấp 2.' },
  { hanzi: '意思', pinyin: 'yìsi', meaning_vi: 'ý nghĩa, thú vị', pos: 'danh từ', hsk_level: 2, lesson: 5, example_zh: '这个词是什么意思？', example_pinyin: 'Zhège cí shì shénme yìsi?', example_vi: 'Từ này có nghĩa là gì?' },
  { hanzi: '问题', pinyin: 'wèntí', meaning_vi: 'vấn đề, câu hỏi', pos: 'danh từ', hsk_level: 2, lesson: 5, example_zh: '请问，我可以问一个问题吗？', example_pinyin: 'Qǐngwèn, wǒ kěyǐ wèn yí gè wèntí ma?', example_vi: 'Xin hỏi, tôi có thể hỏi một câu hỏi được không?' },
  { hanzi: '已经', pinyin: 'yǐjīng', meaning_vi: 'đã', pos: 'phó từ', hsk_level: 2, lesson: 6, example_zh: '我已经学完第一课了。', example_pinyin: 'Wǒ yǐjīng xuéwán dì-yī kè le.', example_vi: 'Tôi đã học xong bài 1 rồi.' },
  { hanzi: '因为', pinyin: 'yīnwèi', meaning_vi: 'bởi vì', pos: 'liên từ', hsk_level: 2, lesson: 6, example_zh: '因为下雨，所以我们没去公园。', example_pinyin: 'Yīnwèi xiàyǔ, suǒyǐ wǒmen méi qù gōngyuán.', example_vi: 'Bởi vì trời mưa nên chúng tôi không đi công viên.' },
  { hanzi: '所以', pinyin: 'suǒyǐ', meaning_vi: 'cho nên, vì vậy', pos: 'liên từ', hsk_level: 2, lesson: 6, example_zh: '他很努力，所以成绩很好。', example_pinyin: 'Tā hěn nǔlì, suǒyǐ chéngjì hěn hǎo.', example_vi: 'Cậu ấy rất chăm chỉ nên thành tích rất tốt.' },
  { hanzi: '为什么', pinyin: 'wèishénme', meaning_vi: 'tại sao', pos: 'đại từ', hsk_level: 2, lesson: 6, example_zh: '你为什么学习汉语？', example_pinyin: 'Nǐ wèishénme xuéxí Hànyǔ?', example_vi: 'Tại sao bạn lại học tiếng Hán?' },
  // Bài 7-8
  { hanzi: '公司', pinyin: 'gōngsī', meaning_vi: 'công ty', pos: 'danh từ', hsk_level: 2, lesson: 7, example_zh: '我坐地铁去公司。', example_pinyin: 'Wǒ zuò dìtiě qù gōngsī.', example_vi: 'Tôi đi tàu điện ngầm đến công ty.' },
  { hanzi: '远', pinyin: 'yuǎn', meaning_vi: 'xa', pos: 'tính từ', hsk_level: 2, lesson: 7, example_zh: '我家离学校很远。', example_pinyin: 'Wǒ jiā lí xuéxiào hěn yuǎn.', example_vi: 'Nhà tôi cách trường rất xa.' },
  { hanzi: '近', pinyin: 'jìn', meaning_vi: 'gần', pos: 'tính từ', hsk_level: 2, lesson: 7, example_zh: '图书馆离宿舍很近。', example_pinyin: 'Túshūguǎn lí sùshè hěn jìn.', example_vi: 'Thư viện cách ký túc xá rất gần.' },
  { hanzi: '公共汽车', pinyin: 'gōnggòng qìchē', meaning_vi: 'xe buýt', pos: 'danh từ', hsk_level: 2, lesson: 7, example_zh: '我们坐公共汽车去吧。', example_pinyin: 'Wǒmen zuò gōnggòng qìchē qù ba.', example_vi: 'Chúng ta đi xe buýt đến đó nhé.' },
  { hanzi: '小时', pinyin: 'xiǎoshí', meaning_vi: 'tiếng đồng hồ', pos: 'danh từ', hsk_level: 2, lesson: 7, example_zh: '坐火车需要三个小时。', example_pinyin: 'Zuò huǒchē xūyào sān gè xiǎoshí.', example_vi: 'Đi tàu hỏa cần ba tiếng đồng hồ.' },
  { hanzi: '告诉', pinyin: 'gàosu', meaning_vi: 'nói cho biết, báo cho', pos: 'động từ', hsk_level: 2, lesson: 8, example_zh: '请告诉我你的电话号码。', example_pinyin: 'Qǐng gàosu wǒ nǐ de diànhuà hàomǎ.', example_vi: 'Hãy cho tôi biết số điện thoại của bạn.' },
  { hanzi: '等', pinyin: 'děng', meaning_vi: 'đợi, chờ', pos: 'động từ', hsk_level: 2, lesson: 8, example_zh: '等一下，我马上来！', example_pinyin: 'Děng yíxià, wǒ mǎshàng lái!', example_vi: 'Đợi một chút, tôi tới ngay!' },
  { hanzi: '知道', pinyin: 'zhīdào', meaning_vi: 'biết', pos: 'động từ', hsk_level: 2, lesson: 8, example_zh: '我知道那个地方在哪儿。', example_pinyin: 'Wǒ zhīdào nàge dìfang zài nǎr.', example_vi: 'Tôi biết chỗ đó ở đâu.' },
  // Bài 9-10
  { hanzi: '比', pinyin: 'bǐ', meaning_vi: 'so với (câu so sánh)', pos: 'giới từ', hsk_level: 2, lesson: 9, example_zh: '今天比昨天暖和。', example_pinyin: 'Jīntiān bǐ zuótiān nuǎnhuo.', example_vi: 'Hôm nay ấm hơn hôm qua.' },
  { hanzi: '可能', pinyin: 'kěnéng', meaning_vi: 'có thể, có lẽ', pos: 'động từ/phó từ', hsk_level: 2, lesson: 9, example_zh: '明天可能会下雪。', example_pinyin: 'Míngtiān kěnéng huì xiàxuě.', example_vi: 'Ngày mai có thể sẽ có tuyết rơi.' },
  { hanzi: '西瓜', pinyin: 'xīguā', meaning_vi: 'dưa hấu', pos: 'danh từ', hsk_level: 2, lesson: 9, example_zh: '夏天的西瓜又甜又便宜。', example_pinyin: 'Xiàtiān de xīguā yòu tián yòu piányi.', example_vi: 'Dưa hấu mùa hè vừa ngọt vừa rẻ.' },
  { hanzi: '正在', pinyin: 'zhèngzài', meaning_vi: 'đang', pos: 'phó từ', hsk_level: 2, lesson: 9, example_zh: '他正在听中文歌。', example_pinyin: 'Tā zhèngzài tīng Zhōngwén gē.', example_vi: 'Anh ấy đang nghe nhạc tiếng Trung.' },
  { hanzi: '希望', pinyin: 'xīwàng', meaning_vi: 'hy vọng', pos: 'động từ', hsk_level: 2, lesson: 10, example_zh: '我希望明年能去上海。', example_pinyin: 'Wǒ xīwàng míngnián néng qù Shànghǎi.', example_vi: 'Tôi hy vọng năm sau có thể đi Thượng Hải.' },
  { hanzi: '欢迎', pinyin: 'huānyíng', meaning_vi: 'hoan nghênh, chào đón', pos: 'động từ', hsk_level: 2, lesson: 10, example_zh: '欢迎来到我们公司！', example_pinyin: 'Huānyíng láidào wǒmen gōngsī!', example_vi: 'Chào mừng đến với công ty chúng tôi!' },
  { hanzi: '唱歌', pinyin: 'chànggē', meaning_vi: 'hát', pos: 'động từ', hsk_level: 2, lesson: 10, example_zh: '妹妹唱歌很好听。', example_pinyin: 'Mèimei chànggē hěn hǎotīng.', example_vi: 'Em gái hát rất hay.' },
  { hanzi: '跳舞', pinyin: 'tiàowǔ', meaning_vi: 'nhảy múa', pos: 'động từ', hsk_level: 2, lesson: 10, example_zh: '她一边唱歌一边跳舞。', example_pinyin: 'Tā yìbiān chànggē yìbiān tiàowǔ.', example_vi: 'Cô ấy vừa hát vừa nhảy.' },
  { hanzi: '便宜', pinyin: 'piányi', meaning_vi: 'rẻ', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '网上买东西很便宜。', example_pinyin: 'Wǎngshàng mǎi dōngxi hěn piányi.', example_vi: 'Mua đồ trên mạng rất rẻ.' },
  { hanzi: '时间', pinyin: 'shíjiān', meaning_vi: 'thời gian', pos: 'danh từ', hsk_level: 2, lesson: 10, example_zh: '周末你有时间吗？', example_pinyin: 'Zhōumò nǐ yǒu shíjiān ma?', example_vi: 'Cuối tuần bạn có thời gian không?' },
  { hanzi: '事情', pinyin: 'shìqing', meaning_vi: 'sự việc, công việc', pos: 'danh từ', hsk_level: 2, lesson: 10, example_zh: '今天有很多事情要做。', example_pinyin: 'Jīntiān yǒu hěn duō shìqing yào zuò.', example_vi: 'Hôm nay có rất nhiều việc phải làm.' },
  { hanzi: '开始', pinyin: 'kāishǐ', meaning_vi: 'bắt đầu', pos: 'động từ', hsk_level: 2, lesson: 10, example_zh: '现在我们开始上课。', example_pinyin: 'Xiànzài wǒmen kāishǐ shàngkè.', example_vi: 'Bây giờ chúng ta bắt đầu vào học.' },
  { hanzi: '完', pinyin: 'wán', meaning_vi: 'xong, hết', pos: 'động từ/bổ ngữ', hsk_level: 2, lesson: 10, example_zh: '我做完作业了。', example_pinyin: 'Wǒ zuòwán zuòyè le.', example_vi: 'Tôi làm xong bài tập rồi.' },
  { hanzi: '错', pinyin: 'cuò', meaning_vi: 'sai, nhầm', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '对不起，我写错了。', example_pinyin: 'Duìbuqǐ, wǒ xiěcuò le.', example_vi: 'Xin lỗi, tôi viết nhầm rồi.' },
  { hanzi: '累', pinyin: 'lèi', meaning_vi: 'mệt mỏi', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '工作了一天，我有点儿累。', example_pinyin: 'Gōngzuò le yì tiān, wǒ yǒudiǎnr lèi.', example_vi: 'Làm việc cả ngày, tôi hơi mệt.' },
  { hanzi: '懂', pinyin: 'dǒng', meaning_vi: 'hiểu', pos: 'động từ', hsk_level: 2, lesson: 10, example_zh: '老师说的话我听懂了。', example_pinyin: 'Lǎoshī shuō de huà wǒ tīngdǒng le.', example_vi: 'Lời thầy giáo nói tôi nghe hiểu rồi.' },
  { hanzi: '晴', pinyin: 'qíng', meaning_vi: 'nắng, quang đãng', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '明天是晴天，我们去爬山吧。', example_pinyin: 'Míngtiān shì qíngtiān, wǒmen qù páshān ba.', example_vi: 'Ngày mai trời nắng, chúng ta đi leo núi nhé.' },
  { hanzi: '阴', pinyin: 'yīn', meaning_vi: 'râm mát, âm u', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '今天是阴天，不冷也不热。', example_pinyin: 'Jīntiān shì yīntiān, bù lěng yě bú rè.', example_vi: 'Hôm nay trời nhiều mây, không lạnh cũng không nóng.' },
  { hanzi: '快', pinyin: 'kuài', meaning_vi: 'nhanh, sắp', pos: 'tính từ/phó từ', hsk_level: 2, lesson: 10, example_zh: '快要下雨了，我们回家吧。', example_pinyin: 'Kuàiyào xiàyǔ le, wǒmen huíjiā ba.', example_vi: 'Sắp mưa rồi, chúng ta về nhà thôi.' },
  { hanzi: '慢', pinyin: 'màn', meaning_vi: 'chậm', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '请说慢一点儿。', example_pinyin: 'Qǐng shuō màn yìdiǎnr.', example_vi: 'Xin hãy nói chậm một chút.' },
  { hanzi: '长', pinyin: 'cháng', meaning_vi: 'dài', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '姐姐的头发很长。', example_pinyin: 'Jiějie de tóufa hěn cháng.', example_vi: 'Tóc của chị gái rất dài.' },
  { hanzi: '贵', pinyin: 'guì', meaning_vi: 'đắt, quý', pos: 'tính từ', hsk_level: 2, lesson: 10, example_zh: '这家饭馆的菜不太贵。', example_pinyin: 'Zhè jiā fànguǎn de cài bú tài guì.', example_vi: 'Món ăn của nhà hàng này không đắt lắm.' },
  { hanzi: '雪', pinyin: 'xuě', meaning_vi: 'tuyết', pos: 'danh từ', hsk_level: 2, lesson: 10, example_zh: '冬天的北京常常下雪。', example_pinyin: 'Dōngtiān de Běijīng chángcháng xiàxuě.', example_vi: 'Mùa đông ở Bắc Kinh thường có tuyết rơi.' },
  { hanzi: '鱼', pinyin: 'yú', meaning_vi: 'cá', pos: 'danh từ', hsk_level: 2, lesson: 10, example_zh: '我最爱吃清蒸鱼。', example_pinyin: 'Wǒ zuì ài chī qīngzhēng yú.', example_vi: 'Tôi thích ăn cá hấp nhất.' },
  { hanzi: '牛奶', pinyin: 'niúnǎi', meaning_vi: 'sữa bò', pos: 'danh từ', hsk_level: 2, lesson: 10, example_zh: '早上喝一杯牛奶对身体很好。', example_pinyin: 'Zǎoshang hē yì bēi niúnǎi duì shēntǐ hěn hǎo.', example_vi: 'Buổi sáng uống một cốc sữa rất tốt cho sức khỏe.' },
  { hanzi: '鸡蛋', pinyin: 'jīdàn', meaning_vi: 'trứng gà', pos: 'danh từ', hsk_level: 2, lesson: 10, example_zh: '早饭我吃了两个鸡蛋。', example_pinyin: 'Zǎofàn wǒ chī le liǎng gè jīdàn.', example_vi: 'Bữa sáng tôi ăn hai quả trứng gà.' },
];

// Deduplicate HSK2 by hanzi just in case
const uniqueVocab = (arr) => {
  const seen = new Set();
  return arr.filter((x) => {
    if (seen.has(x.hanzi)) return false;
    seen.add(x.hanzi);
    return true;
  });
};

const HSK1_GRAMMAR = [
  {
    code: 'HSK1-G01',
    pattern: 'A 是 B',
    title: 'Câu phán đoán với 是 (là)',
    hsk_level: 1,
    lesson: 3,
    explanation_vi: 'Dùng động từ "是" để nối chủ ngữ với danh từ chỉ người, nghề nghiệp, quốc tịch hoặc sự vật. Phủ định dùng "不是".',
    usage_note: 'Không dùng 是 trước tính từ đơn thuần như "我很是高兴" (sai) -> dùng "我很高兴".',
    examples: [
      { zh: '我是越南学生。', pinyin: 'Wǒ shì Yuènán xuésheng.', vi: 'Tôi là sinh viên Việt Nam.', blank_target: '是', tokens: ['我', '是', '越南', '学生', '。'] },
      { zh: '他不是我们的老师。', pinyin: 'Tā bú shì wǒmen de lǎoshī.', vi: 'Anh ấy không phải giáo viên của chúng tôi.', blank_target: '不是', tokens: ['他', '不是', '我们', '的', '老师', '。'] }
    ]
  },
  {
    code: 'HSK1-G02',
    pattern: '……吗？',
    title: 'Câu hỏi nghi vấn với trợ từ 吗',
    hsk_level: 1,
    lesson: 3,
    explanation_vi: 'Thêm trợ từ ngữ khí "吗" vào cuối câu trần thuật để tạo thành câu hỏi Có/Không mà không cần đảo ngữ.',
    usage_note: 'Không dùng "吗" cùng các đại từ nghi vấn như 什么, 谁, 哪儿.',
    examples: [
      { zh: '你是中国老师吗？', pinyin: 'Nǐ shì Zhōngguó lǎoshī ma?', vi: 'Bạn là giáo viên Trung Quốc phải không?', blank_target: '吗', tokens: ['你', '是', '中国', '老师', '吗', '？'] },
      { zh: '你今天喝茶吗？', pinyin: 'Nǐ jīntiān hē chá ma?', vi: 'Hôm nay bạn có uống trà không?', blank_target: '吗', tokens: ['你', '今天', '喝', '茶', '吗', '？'] }
    ]
  },
  {
    code: 'HSK1-G03',
    pattern: '……的……',
    title: 'Trợ từ kết cấu 的 (của)',
    hsk_level: 1,
    lesson: 4,
    explanation_vi: 'Biểu thị quan hệ sở hữu hoặc định ngữ (Định ngữ + 的 + Danh từ trung tâm).',
    usage_note: 'Với người thân hoặc quan hệ thân thiết đôi khi có thể lược bỏ 的, ví dụ 我爸爸, 我朋友.',
    examples: [
      { zh: '她是我的汉语老师。', pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī.', vi: 'Cô ấy là giáo viên tiếng Hán của tôi.', blank_target: '的', tokens: ['她', '是', '我', '的', '汉语', '老师', '。'] },
      { zh: '这是大卫的新电脑。', pinyin: 'Zhè shì Dàwèi de xīn diànnǎo.', vi: 'Đây là máy tính mới của David.', blank_target: '的', tokens: ['这', '是', '大卫', '的', '新', '电脑', '。'] }
    ]
  },
  {
    code: 'HSK1-G04',
    pattern: '……有…… / 没有……',
    title: 'Câu biểu thị sở hữu hoặc tồn tại với 有',
    hsk_level: 1,
    lesson: 5,
    explanation_vi: 'Dùng "有" để nói có cái gì, nhà có mấy người. Thể phủ định luôn dùng "没有" (không bao giờ dùng 不有).',
    usage_note: 'Phủ định của 有 là 没有, không dùng 不.',
    examples: [
      { zh: '我家有四口人。', pinyin: 'Wǒ jiā yǒu sì kǒu rén.', vi: 'Gia đình tôi có bốn người.', blank_target: '有', tokens: ['我', '家', '有', '四', '口', '人', '。'] },
      { zh: '我没有中国朋友。', pinyin: 'Wǒ méiyǒu Zhōngguó péngyou.', vi: 'Tôi không có bạn người Trung Quốc.', blank_target: '没有', tokens: ['我', '没有', '中国', '朋友', '。'] }
    ]
  },
  {
    code: 'HSK1-G05',
    pattern: '会 + Động từ',
    title: 'Động từ năng nguyện 会 (biết làm qua học tập)',
    hsk_level: 1,
    lesson: 6,
    explanation_vi: 'Biểu thị năng lực hoặc kỹ năng đạt được thông qua học tập, rèn luyện (nói ngoại ngữ, viết chữ, nấu ăn). Phủ định dùng "不会".',
    usage_note: 'Khác với 能 (điều kiện khách quan/khả năng) và 知道 (biết thông tin).',
    examples: [
      { zh: '我会写这个汉字。', pinyin: 'Wǒ huì xiě zhège Hànzì.', vi: 'Tôi biết viết chữ Hán này.', blank_target: '会', tokens: ['我', '会', '写', '这个', '汉字', '。'] },
      { zh: '我不会做中国菜。', pinyin: 'Wǒ bú huì zuò Zhōngguó cài.', vi: 'Tôi không biết nấu món Trung Quốc.', blank_target: '不会', tokens: ['我', '不会', '做', '中国', '菜', '。'] }
    ]
  },
  {
    code: 'HSK1-G06',
    pattern: 'Chủ ngữ + 很 + Tính từ',
    title: 'Câu vị ngữ tính từ với phó từ 很',
    hsk_level: 1,
    lesson: 7,
    explanation_vi: 'Trong câu khẳng định dùng tính từ làm vị ngữ, thường đặt "很" trước tính từ (làm chức năng nối ngữ khí tự nhiên chứ không nhất thiết mang nghĩa "rất").',
    usage_note: 'Nếu bỏ 很 sẽ tạo cảm giác so sánh đối chiếu (ví dụ: 今天热，昨天冷).',
    examples: [
      { zh: '今天的天气很好。', pinyin: 'Jīntiān de tiānqì hěn hǎo.', vi: 'Thời tiết hôm nay rất đẹp.', blank_target: '很好', tokens: ['今天', '的', '天气', '很', '好', '。'] },
      { zh: '学习汉语很有意思。', pinyin: 'Xuéxí Hànyǔ hěn yǒu yìsi.', vi: 'Học tiếng Hán rất thú vị.', blank_target: '很有意思', tokens: ['学习', '汉语', '很', '有意思', '。'] }
    ]
  },
  {
    code: 'HSK1-G07',
    pattern: '想 + Động từ',
    title: 'Động từ năng nguyện 想 (muốn)',
    hsk_level: 1,
    lesson: 8,
    explanation_vi: 'Đặt trước động từ để diễn đạt mong muốn, dự định làm việc gì đó một cách lịch sự. Phủ định dùng "不想".',
    usage_note: 'Khi muốn bày tỏ nguyện vọng mạnh hơn dùng 要.',
    examples: [
      { zh: '我想买一本汉语书。', pinyin: 'Wǒ xiǎng mǎi yì běn Hànyǔ shū.', vi: 'Tôi muốn mua một quyển sách tiếng Hán.', blank_target: '想', tokens: ['我', '想', '买', '一', '本', '汉语', '书', '。'] },
      { zh: '中午我想吃米饭。', pinyin: 'Zhōngwǔ wǒ xiǎng chī mǐfàn.', vi: 'Buổi trưa tôi muốn ăn cơm.', blank_target: '想', tokens: ['中午', '我', '想', '吃', '米饭', '。'] }
    ]
  },
  {
    code: 'HSK1-G08',
    pattern: '在 + Địa điểm + Động từ',
    title: 'Giới từ 在 chỉ địa điểm xảy ra hành động',
    hsk_level: 1,
    lesson: 9,
    explanation_vi: 'Cụm từ chỉ địa điểm (在 + Nơi chốn) phải đặt TRƯỚC động từ trong tiếng Trung (khác với tiếng Việt đặt ở cuối câu).',
    usage_note: 'Trật tự chuẩn: Chủ ngữ + 在 + Địa điểm + Động từ + Tân ngữ.',
    examples: [
      { zh: '他在北京医院工作。', pinyin: 'Tā zài Běijīng yīyuàn gōngzuò.', vi: 'Anh ấy làm việc tại bệnh viện Bắc Kinh.', blank_target: '在', tokens: ['他', '在', '北京', '医院', '工作', '。'] },
      { zh: '我们在学校图书馆看书。', pinyin: 'Wǒmen zài xuéxiào túshūguǎn kàn shū.', vi: 'Chúng tôi đọc sách ở thư viện trường.', blank_target: '在', tokens: ['我们', '在', '学校', '图书馆', '看书', '。'] }
    ]
  },
  {
    code: 'HSK1-G09',
    pattern: '……了 (cuối câu)',
    title: 'Trợ từ ngữ khí 了 biểu thị thay đổi hoặc đã hoàn thành',
    hsk_level: 1,
    lesson: 10,
    explanation_vi: 'Đặt "了" ở cuối câu để chỉ tình huống mới xuất hiện hoặc hành động đã xảy ra. Phủ định hành động đã qua dùng "没(有) + V" và bỏ 了.',
    usage_note: 'Không dùng 不 + V + 了 để phủ định việc chưa xảy ra.',
    examples: [
      { zh: '现在下午五点了。', pinyin: 'Xiànzài xiàwǔ wǔ diǎn le.', vi: 'Bây giờ là 5 giờ chiều rồi.', blank_target: '了', tokens: ['现在', '下午', '五', '点', '了', '。'] },
      { zh: '他昨天去医院了。', pinyin: 'Tā zuótiān qù yīyuàn le.', vi: 'Hôm qua anh ấy đã đi bệnh viện rồi.', blank_target: '了', tokens: ['他', '昨天', '去', '医院', '了', '。'] }
    ]
  },
  {
    code: 'HSK1-G10',
    pattern: '……太 + Tính từ + 了',
    title: 'Cấu trúc cảm thán 太……了 (quá... rồi)',
    hsk_level: 1,
    lesson: 10,
    explanation_vi: 'Biểu thị mức độ cao hoặc cảm xúc ngạc nhiên, khen ngợi hay than phiền.',
    usage_note: 'Trong câu khẳng định thường đi kèm 了 ở cuối câu; câu phủ định 不太 + Adj thì không có 了.',
    examples: [
      { zh: '今天天气太冷了！', pinyin: 'Jīntiān tiānqì tài lěng le!', vi: 'Thời tiết hôm nay lạnh quá đi!', blank_target: '太冷了', tokens: ['今天', '天气', '太', '冷', '了', '！'] },
      { zh: '这个汉字太难写了。', pinyin: 'Zhège Hànzì tài nán xiě le.', vi: 'Chữ Hán này khó viết quá rồi.', blank_target: '太难写了', tokens: ['这个', '汉字', '太', '难', '写', '了', '。'] }
    ]
  }
];

const HSK2_GRAMMAR = [
  {
    code: 'HSK2-G01',
    pattern: '因为……，所以……',
    title: 'Câu phức nhân quả 因为……所以……',
    hsk_level: 2,
    lesson: 6,
    explanation_vi: 'Dùng để nối vế nguyên nhân (因为) và vế kết quả (所以). Trong tiếng Trung thường dùng cả cặp hoặc chỉ dùng một trong hai vế.',
    usage_note: 'Luôn đứng theo thứ tự nguyên nhân trước, kết quả sau.',
    examples: [
      { zh: '因为今天下雨，所以我没去运动。', pinyin: 'Yīnwèi jīntiān xiàyǔ, suǒyǐ wǒ méi qù yùndòng.', vi: 'Vì hôm nay trời mưa nên tôi không đi tập thể dục.', blank_target: '所以', tokens: ['因为', '今天', '下雨', '，', '所以', '我', '没去', '运动', '。'] },
      { zh: '因为她很努力，所以汉语说得很好。', pinyin: 'Yīnwèi tā hěn nǔlì, suǒyǐ Hànyǔ shuō de hěn hǎo.', vi: 'Vì cô ấy rất chăm chỉ nên nói tiếng Hán rất giỏi.', blank_target: '因为', tokens: ['因为', '她', '很', '努力', '，', '所以', '汉语', '说得', '很好', '。'] }
    ]
  },
  {
    code: 'HSK2-G02',
    pattern: 'A 比 B + Tính từ',
    title: 'Câu so sánh hơn với 比',
    hsk_level: 2,
    lesson: 9,
    explanation_vi: 'So sánh hai đối tượng A và B: A hơn B ở tính chất nào đó. Phủ định dùng "A 没有 B + Tính từ".',
    usage_note: 'Tuyệt đối không dùng 很 hay 非常 trước tính từ trong câu 比 (sai: 他比我很高). Dùng 一点儿 hoặc 得多 ở sau tính từ để chỉ mức độ chênh lệch.',
    examples: [
      { zh: '今天比昨天冷得多。', pinyin: 'Jīntiān bǐ zuótiān lěng de duō.', vi: 'Hôm nay lạnh hơn hôm qua nhiều.', blank_target: '比', tokens: ['今天', '比', '昨天', '冷', '得多', '。'] },
      { zh: '坐地铁比坐公共汽车快一点儿。', pinyin: 'Zuò dìtiě bǐ zuò gōnggòng qìchē kuài yìdiǎnr.', vi: 'Đi tàu điện ngầm nhanh hơn đi xe buýt một chút.', blank_target: '比', tokens: ['坐', '地铁', '比', '坐', '公共汽车', '快', '一点儿', '。'] }
    ]
  },
  {
    code: 'HSK2-G03',
    pattern: '是……的',
    title: 'Cấu trúc nhấn mạnh 是……的',
    hsk_level: 2,
    lesson: 4,
    explanation_vi: 'Nhấn mạnh thời gian, địa điểm, cách thức hoặc chủ thể của một hành động ĐÃ xảy ra trong quá khứ.',
    usage_note: 'Là một trong những điểm ngữ pháp cốt lõi nhất của HSK 2. Phủ định thêm 不 trước 是.',
    examples: [
      { zh: '我是去年九月来中国的。', pinyin: 'Wǒ shì qùnián jiǔyuè lái Zhōngguó de.', vi: 'Tôi đến Trung Quốc vào tháng 9 năm ngoái.', blank_target: '是', tokens: ['我', '是', '去年', '九月', '来', '中国', '的', '。'] },
      { zh: '这块手表是妈妈给我买的。', pinyin: 'Zhè kuài shǒubiǎo shì māma gěi wǒ mǎi de.', vi: 'Chiếc đồng hồ này là mẹ mua cho tôi.', blank_target: '的', tokens: ['这块', '手表', '是', '妈妈', '给我', '买', '的', '。'] }
    ]
  },
  {
    code: 'HSK2-G04',
    pattern: '正在 + Động từ (+ 呢)',
    title: 'Hành động đang tiếp diễn 正在……呢',
    hsk_level: 2,
    lesson: 9,
    explanation_vi: 'Diễn đạt hành động đang diễn ra tại thời điểm nói. Có thể dùng 在, 正在 và kết hợp trợ từ 呢 ở cuối câu.',
    usage_note: 'Phủ định dùng 没(有)在 + Động từ.',
    examples: [
      { zh: '爸爸正在看今天的报纸呢。', pinyin: 'Bàba zhèngzài kàn jīntiān de bàozhǐ ne.', vi: 'Bố đang đọc báo hôm nay đấy.', blank_target: '正在', tokens: ['爸爸', '正在', '看', '今天的', '报纸', '呢', '。'] },
      { zh: '大家正在准备明天的考试。', pinyin: 'Dàjiā zhèngzài zhǔnbèi míngtiān de kǎoshì.', vi: 'Mọi người đang chuẩn bị cho kỳ thi ngày mai.', blank_target: '正在', tokens: ['大家', '正在', '准备', '明天的', '考试', '。'] }
    ]
  },
  {
    code: 'HSK2-G05',
    pattern: '已经……了',
    title: 'Phó từ 已经……了 (đã ... rồi)',
    hsk_level: 2,
    lesson: 6,
    explanation_vi: 'Nhấn mạnh hành động đã hoàn tất hoặc trạng thái đã đạt tới một mốc nào đó. Thường đi kèm 了 ở cuối câu.',
    usage_note: 'Thường đặt trước động từ hoặc thời gian.',
    examples: [
      { zh: '我已经吃过早饭了。', pinyin: 'Wǒ yǐjīng chī guo zǎofàn le.', vi: 'Tôi đã ăn sáng rồi.', blank_target: '已经', tokens: ['我', '已经', '吃过', '早饭', '了', '。'] },
      { zh: '他已经离开公司回家了。', pinyin: 'Tā yǐjīng líkāi gōngsī huíjiā le.', vi: 'Anh ấy đã rời công ty về nhà rồi.', blank_target: '已经', tokens: ['他', '已经', '离开', '公司', '回家', '了', '。'] }
    ]
  },
  {
    code: 'HSK2-G06',
    pattern: 'A 离 B + 远 / 近',
    title: 'Giới từ 离 chỉ khoảng cách giữa hai địa điểm',
    hsk_level: 2,
    lesson: 7,
    explanation_vi: 'Dùng "A 离 B + Khoảng cách / 远 / 近" để miêu tả địa điểm A cách địa điểm B bao xa.',
    usage_note: 'Không dùng 在 hay 到 thay cho 离 khi nói khoảng cách tĩnh.',
    examples: [
      { zh: '我家离学校很近。', pinyin: 'Wǒ jiā lí xuéxiào hěn jìn.', vi: 'Nhà tôi cách trường học rất gần.', blank_target: '离', tokens: ['我', '家', '离', '学校', '很近', '。'] },
      { zh: '火车站离机场很远吗？', pinyin: 'Huǒchēzhàn lí jīchǎng hěn yuǎn ma?', vi: 'Ga tàu hỏa cách sân bay có xa không?', blank_target: '离', tokens: ['火车站', '离', '机场', '很远', '吗', '？'] }
    ]
  },
  {
    code: 'HSK2-G07',
    pattern: '一边 V1，一边 V2',
    title: 'Hai hành động diễn ra đồng thời 一边……一边……',
    hsk_level: 2,
    lesson: 10,
    explanation_vi: 'Diễn tả một chủ thể thực hiện hai hành động cùng một lúc (vừa làm việc này vừa làm việc kia).',
    usage_note: 'Cả hai hành động phải do cùng một chủ ngữ thực hiện.',
    examples: [
      { zh: '我喜欢一边喝茶一边看书。', pinyin: 'Wǒ xǐhuan yìbiān hē chá yìbiān kàn shū.', vi: 'Tôi thích vừa uống trà vừa đọc sách.', blank_target: '一边', tokens: ['我', '喜欢', '一边', '喝茶', '一边', '看书', '。'] },
      { zh: '她一边唱歌一边跳舞。', pinyin: 'Tā yìbiān chànggē yìbiān tiàowǔ.', vi: 'Cô ấy vừa hát vừa nhảy.', blank_target: '一边', tokens: ['她', '一边', '唱歌', '一边', '跳舞', '。'] }
    ]
  },
  {
    code: 'HSK2-G08',
    pattern: 'Động từ + 得 + Tính từ',
    title: 'Bổ ngữ trạng thái với 得',
    hsk_level: 2,
    lesson: 5,
    explanation_vi: 'Đánh giá hoặc miêu tả mức độ, kết quả của hành động (nói hay, chạy nhanh, viết đẹp). Nếu động từ có tân ngữ thì phải lặp lại động từ: V + O + V + 得 + Adj.',
    usage_note: 'Phủ định đặt 不 trước tính từ: 说得不好.',
    examples: [
      { zh: '你的汉语说得真流利！', pinyin: 'Nǐ de Hànyǔ shuō de zhēn liúlì!', vi: 'Tiếng Hán của bạn nói thật trôi chảy!', blank_target: '说得', tokens: ['你的', '汉语', '说得', '真', '流利', '！'] },
      { zh: '他今天起床起得很早。', pinyin: 'Tā jīntiān qǐchuáng qǐ de hěn zǎo.', vi: 'Hôm nay anh ấy dậy rất sớm.', blank_target: '起得', tokens: ['他', '今天', '起床', '起得', '很早', '。'] }
    ]
  },
  {
    code: 'HSK2-G09',
    pattern: '快要……了 / 要……了',
    title: 'Trạng thái sắp xảy ra 快要……了',
    hsk_level: 2,
    lesson: 10,
    explanation_vi: 'Biểu thị sự việc chuẩn bị diễn ra trong thời gian rất ngắn sắp tới. Nếu có từ chỉ thời gian cụ thể thì chỉ dùng 要……了.',
    usage_note: 'Không dùng 快要 khi có từ chỉ thời gian cụ thể như 明天, 下个月.',
    examples: [
      { zh: '快要下雨了，我们快回家吧。', pinyin: 'Kuàiyào xiàyǔ le, wǒmen kuài huíjiā ba.', vi: 'Sắp mưa rồi, chúng ta mau về nhà thôi.', blank_target: '快要', tokens: ['快要', '下雨', '了', '，', '我们', '快', '回家', '吧', '。'] },
      { zh: '公共汽车快要到了。', pinyin: 'Gōnggòng qìchē kuàiyào dào le.', vi: 'Xe buýt sắp đến nơi rồi.', blank_target: '快要', tokens: ['公共汽车', '快要', '到了', '。'] }
    ]
  },
  {
    code: 'HSK2-G10',
    pattern: 'Động từ + 完 / 懂 / 错',
    title: 'Bổ ngữ kết quả 完, 懂, 错',
    hsk_level: 2,
    lesson: 10,
    explanation_vi: 'Gắn trực tiếp sau động từ để nêu rõ kết quả của hành động (làm xong = 做完, nghe hiểu = 听懂, viết sai = 写错).',
    usage_note: 'Phủ định dùng 没 + Động từ + Bổ ngữ kết quả (没做完).',
    examples: [
      { zh: '我已经做完今天的作业了。', pinyin: 'Wǒ yǐjīng zuòwán jīntiān de zuòyè le.', vi: 'Tôi đã làm xong bài tập hôm nay rồi.', blank_target: '做完', tokens: ['我', '已经', '做完', '今天的', '作业', '了', '。'] },
      { zh: '老师的话我完全听懂了。', pinyin: 'Lǎoshī de huà wǒ wánquán tīngdǒng le.', vi: 'Lời của thầy giáo tôi đã nghe hiểu hoàn toàn rồi.', blank_target: '听懂', tokens: ['老师的', '话', '我', '完全', '听懂', '了', '。'] }
    ]
  }
];

const HSK1_DICTATION = [
  { hsk_level: 1, lesson: 1, topic: 'Chào hỏi', hanzi: '你好，很高兴认识你。', pinyin: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ.', meaning_vi: 'Xin chào, rất vui được làm quen với bạn.' },
  { hsk_level: 1, lesson: 2, topic: 'Cảm ơn', hanzi: '谢谢你，不客气！', pinyin: 'Xièxie nǐ, bú kèqi!', meaning_vi: 'Cảm ơn bạn, đừng khách sáo!' },
  { hsk_level: 1, lesson: 2, topic: 'Xin lỗi', hanzi: '对不起，没关系。', pinyin: 'Duìbuqǐ, méi guānxi.', meaning_vi: 'Xin lỗi. Không sao đâu.' },
  { hsk_level: 1, lesson: 3, topic: 'Giới thiệu tên', hanzi: '你叫什么名字？', pinyin: 'Nǐ jiào shénme míngzi?', meaning_vi: 'Bạn tên là gì?' },
  { hsk_level: 1, lesson: 3, topic: 'Quốc tịch', hanzi: '我是越南人，我学习汉语。', pinyin: 'Wǒ shì Yuènánrén, wǒ xuéxí Hànyǔ.', meaning_vi: 'Tôi là người Việt Nam, tôi học tiếng Hán.' },
  { hsk_level: 1, lesson: 4, topic: 'Bạn bè', hanzi: '李明是我的好朋友。', pinyin: 'Lǐ Míng shì wǒ de hǎo péngyou.', meaning_vi: 'Lý Minh là bạn thân của tôi.' },
  { hsk_level: 1, lesson: 4, topic: 'Giáo viên', hanzi: '她是我们的汉语老师。', pinyin: 'Tā shì wǒmen de Hànyǔ lǎoshī.', meaning_vi: 'Cô ấy là giáo viên tiếng Hán của chúng tôi.' },
  { hsk_level: 1, lesson: 5, topic: 'Gia đình', hanzi: '我家有四口人。', pinyin: 'Wǒ jiā yǒu sì kǒu rén.', meaning_vi: 'Gia đình tôi có bốn người.' },
  { hsk_level: 1, lesson: 5, topic: 'Tuổi tác', hanzi: '王老师的女儿今年八岁了。', pinyin: 'Wáng lǎoshī de nǚ’ér jīnnián bā suì le.', meaning_vi: 'Con gái thầy Vương năm nay tám tuổi rồi.' },
  { hsk_level: 1, lesson: 6, topic: 'Kỹ năng', hanzi: '我会说一点儿汉语。', pinyin: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', meaning_vi: 'Tôi biết nói một chút tiếng Hán.' },
  { hsk_level: 1, lesson: 6, topic: 'Chữ Hán', hanzi: '这个汉字怎么写？', pinyin: 'Zhège Hànzì zěnme xiě?', meaning_vi: 'Chữ Hán này viết như thế nào?' },
  { hsk_level: 1, lesson: 7, topic: 'Thời gian', hanzi: '今天是十月十五号，星期三。', pinyin: 'Jīntiān shì shíyuè shíwǔ hào, xīngqīsān.', meaning_vi: 'Hôm nay là ngày 15 tháng 10, thứ Tư.' },
  { hsk_level: 1, lesson: 7, topic: 'Trường học', hanzi: '明天下午我去学校看书。', pinyin: 'Míngtiān xiàwǔ wǒ qù xuéxiào kàn shū.', meaning_vi: 'Chiều mai tôi đến trường đọc sách.' },
  { hsk_level: 1, lesson: 8, topic: 'Ăn uống', hanzi: '我想喝茶，不想吃米饭。', pinyin: 'Wǒ xiǎng hē chá, bù xiǎng chī mǐfàn.', meaning_vi: 'Tôi muốn uống trà, không muốn ăn cơm.' },
  { hsk_level: 1, lesson: 8, topic: 'Mua sắm', hanzi: '请问，这个杯子多少钱？', pinyin: 'Qǐngwèn, zhège bēizi duōshao qián?', meaning_vi: 'Xin hỏi, chiếc cốc này bao nhiêu tiền?' },
  { hsk_level: 1, lesson: 9, topic: 'Vị trí', hanzi: '小猫在椅子下面睡觉。', pinyin: 'Xiǎomāo zài yǐzi xiàmiàn shuìjiào.', meaning_vi: 'Con mèo nhỏ đang ngủ dưới ghế.' },
  { hsk_level: 1, lesson: 9, topic: 'Nghề nghiệp', hanzi: '我爸爸在一家医院工作，他是医生。', pinyin: 'Wǒ bàba zài yì jiā yīyuàn gōngzuò, tā shì yīshēng.', meaning_vi: 'Bố tôi làm việc ở một bệnh viện, ông ấy là bác sĩ.' },
  { hsk_level: 1, lesson: 10, topic: 'Giờ giấc', hanzi: '现在上午九点二十分。', pinyin: 'Xiànzài shàngwǔ jiǔ diǎn èrshí fēn.', meaning_vi: 'Bây giờ là 9 giờ 20 phút sáng.' },
  { hsk_level: 1, lesson: 10, topic: 'Thời tiết', hanzi: '北京的天气不太冷也不太热。', pinyin: 'Běijīng de tiānqì bú tài lěng yě bú tài rè.', meaning_vi: 'Thời tiết Bắc Kinh không quá lạnh cũng không quá nóng.' },
  { hsk_level: 1, lesson: 10, topic: 'Liên lạc', hanzi: '我在用电脑给妈妈打电话。', pinyin: 'Wǒ zài yòng diànnǎo gěi māma dǎ diànhuà.', meaning_vi: 'Tôi đang dùng máy tính gọi điện cho mẹ.' },
];

const HSK2_DICTATION = [
  { hsk_level: 2, lesson: 1, topic: 'Du lịch', hanzi: '九月去北京旅游是最好的。', pinyin: 'Jiǔyuè qù Běijīng lǚyóu shì zuì hǎo de.', meaning_vi: 'Tháng 9 đi Bắc Kinh du lịch là tốt nhất.' },
  { hsk_level: 2, lesson: 1, topic: 'Thể thao', hanzi: '我每天早上六点起床去运动。', pinyin: 'Wǒ měitiān zǎoshang liù diǎn qǐchuáng qù yùndòng.', meaning_vi: 'Mỗi sáng tôi dậy lúc 6 giờ đi tập thể dục.' },
  { hsk_level: 2, lesson: 2, topic: 'Sức khỏe', hanzi: '他昨天生病了，现在在家休息。', pinyin: 'Tā zuótiān shēngbìng le, xiànzài zài jiā xiūxi.', meaning_vi: 'Hôm qua anh ấy bị ốm rồi, giờ đang nghỉ ở nhà.' },
  { hsk_level: 2, lesson: 2, topic: 'Bác sĩ dặn', hanzi: '多喝水，按时吃药，身体就会好。', pinyin: 'Duō hē shuǐ, ànshí chī yào, shēntǐ jiù huì hǎo.', meaning_vi: 'Uống nhiều nước, uống thuốc đúng giờ, sức khỏe sẽ tốt lên.' },
  { hsk_level: 2, lesson: 3, topic: 'Đồ dùng', hanzi: '桌子上的那块手表是我爸爸的。', pinyin: 'Zhuōzi shàng de nà kuài shǒubiǎo shì wǒ bàba de.', meaning_vi: 'Chiếc đồng hồ trên bàn kia là của bố tôi.' },
  { hsk_level: 2, lesson: 3, topic: 'Mua quần áo', hanzi: '这件红色的衣服又好看又便宜。', pinyin: 'Zhè jiàn hóngsè de yīfu yòu hǎokàn yòu piányi.', meaning_vi: 'Chiếc áo màu đỏ này vừa đẹp vừa rẻ.' },
  { hsk_level: 2, lesson: 4, topic: 'Sinh nhật', hanzi: '明天是姐姐的生日，我们一起去唱歌吧。', pinyin: 'Míngtiān shì jiějie de shēngrì, wǒmen yìqǐ qù chànggē ba.', meaning_vi: 'Ngày mai là sinh nhật chị gái, chúng ta cùng đi hát nhé.' },
  { hsk_level: 2, lesson: 4, topic: 'Giúp đỡ', hanzi: '非常感谢你昨天来公司帮忙。', pinyin: 'Fēicháng gǎnxiè nǐ zuótiān lái gōngsī bāngmáng.', meaning_vi: 'Rất cảm ơn bạn hôm qua đã đến công ty giúp đỡ.' },
  { hsk_level: 2, lesson: 5, topic: 'Thi cử', hanzi: '我正在准备下个月的汉语考试。', pinyin: 'Wǒ zhèngzài zhǔnbèi xià gè yuè de Hànyǔ kǎoshì.', meaning_vi: 'Tôi đang chuẩn bị cho kỳ thi tiếng Hán tháng sau.' },
  { hsk_level: 2, lesson: 5, topic: 'Học tập', hanzi: '请问，这个句子是什么意思？', pinyin: 'Qǐngwèn, zhège jùzi shì shénme yìsi?', meaning_vi: 'Xin hỏi, câu này có nghĩa là gì vậy?' },
  { hsk_level: 2, lesson: 6, topic: 'Nhân quả', hanzi: '因为下雨了，所以我们没去打篮球。', pinyin: 'Yīnwèi xiàyǔ le, suǒyǐ wǒmen méi qù dǎ lánqiú.', meaning_vi: 'Vì trời mưa rồi nên chúng tôi không đi chơi bóng rổ.' },
  { hsk_level: 2, lesson: 6, topic: 'Lý do', hanzi: '你为什么这么喜欢学习中国文化？', pinyin: 'Nǐ wèishénme zhème xǐhuan xuéxí Zhōngguó wénhuà?', meaning_vi: 'Tại sao bạn lại thích học văn hóa Trung Quốc như vậy?' },
  { hsk_level: 2, lesson: 7, topic: 'Khoảng cách', hanzi: '我家离公司很近，走路只要十分钟。', pinyin: 'Wǒ jiā lí gōngsī hěn jìn, zǒulù zhǐ yào shí fēnzhōng.', meaning_vi: 'Nhà tôi cách công ty rất gần, đi bộ chỉ mất 10 phút.' },
  { hsk_level: 2, lesson: 7, topic: 'Giao thông', hanzi: '坐公共汽车去火车站需要一个小时。', pinyin: 'Zuò gōnggòng qìchē qù huǒchēzhàn xūyào yí gè xiǎoshí.', meaning_vi: 'Đi xe buýt đến ga tàu cần một tiếng đồng hồ.' },
  { hsk_level: 2, lesson: 8, topic: 'Nhắn nhủ', hanzi: '等一下，我把我的手机号码告诉你。', pinyin: 'Děng yíxià, wǒ bǎ wǒ de shǒujī hàomǎ gàosu nǐ.', meaning_vi: 'Đợi một chút, tôi nói số điện thoại của tôi cho bạn.' },
  { hsk_level: 2, lesson: 9, topic: 'So sánh', hanzi: '今天的西瓜比昨天买的甜多了。', pinyin: 'Jīntiān de xīguā bǐ zuótiān mǎi de tián duō le.', meaning_vi: 'Dưa hấu hôm nay ngọt hơn hôm qua mua nhiều.' },
  { hsk_level: 2, lesson: 9, topic: 'Dự báo', hanzi: '外边阴天了，下午可能会下大雪。', pinyin: 'Wàibian yīntiān le, xiàwǔ kěnéng huì xià dàxuě.', meaning_vi: 'Bên ngoài trời âm u rồi, buổi chiều có thể có tuyết rơi lớn.' },
  { hsk_level: 2, lesson: 10, topic: 'Hy vọng', hanzi: '我希望明年能去上海看看老朋友。', pinyin: 'Wǒ xīwàng míngnián néng qù Shànghǎi kànkan lǎo péngyou.', meaning_vi: 'Tôi hy vọng năm sau có thể đến Thượng Hải thăm bạn cũ.' },
  { hsk_level: 2, lesson: 10, topic: 'Hoàn thành', hanzi: '我已经做完作业了，现在有点儿累。', pinyin: 'Wǒ yǐjīng zuòwán zuòyè le, xiànzài yǒudiǎnr lèi.', meaning_vi: 'Tôi đã làm xong bài tập rồi, giờ hơi mệt một chút.' },
  { hsk_level: 2, lesson: 10, topic: 'Nghe hiểu', hanzi: '请说慢一点儿，这样我才能听懂。', pinyin: 'Qǐng shuō màn yìdiǎnr, zhèyàng wǒ cái néng tīngdǒng.', meaning_vi: 'Xin hãy nói chậm một chút, như vậy tôi mới nghe hiểu được.' },
];

module.exports = {
  vocab: uniqueVocab([...HSK1_VOCAB, ...HSK2_VOCAB]),
  grammar: [...HSK1_GRAMMAR, ...HSK2_GRAMMAR],
  dictation: [...HSK1_DICTATION, ...HSK2_DICTATION],
};
