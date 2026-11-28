======================================================================
HƯỚNG DẪN TỰ ĐỘNG ĐẨY TỪ VỰNG & NGỮ PHÁP (AUTO IMPORT)
======================================================================
Thả bất kỳ file .txt, .csv, .tsv hoặc .json nào vào thư mục:
  C:\tiengtrung\auto_import\

Server tự động theo dõi thư mục này. Sau khi nhập thành công, file sẽ
được chuyển vào thư mục C:\tiengtrung\auto_import\processed\

1) ĐỊNH DẠNG TỪ VỰNG (.txt / .csv) - Mỗi dòng một từ:
   学习 | xuéxí | học tập | 我每天学习中文。
   或者仅需 dán từ tiếng Trung thô:
   电脑
   图书馆
   (Hệ thống tự tra từ điển HSK để điền Pinyin & nghĩa tiếng Việt!)

2) ĐỊNH DẠNG JSON TỪ VỰNG (ví dụ: vocab_moi.json):
   [
     {
       "hanzi": "习惯",
       "pinyin": "xíguàn",
       "meaning_vi": "thói quen, quen với",
       "hsk_level": 3,
       "lesson": 5,
       "example_zh": "我已经习惯这里的生活了。",
       "example_pinyin": "Wǒ yǐjīng xíguàn zhèlǐ de shēnghuó le.",
       "example_vi": "Tôi đã quen với cuộc sống ở đây rồi."
     }
   ]

3) ĐỊNH DẠNG NGỮ PHÁP:
   Đặt tên file bắt đầu bằng "grammar" (ví dụ: grammar_hsk3.json):
   {
     "type": "grammar",
     "items": [
       {
         "pattern": "越 A 越 B",
         "title": "Càng A càng B",
         "hsk_level": 3,
         "lesson": 12,
         "explanation_vi": "Diễn tả mức độ của B thay đổi theo sự thay đổi của A.",
         "examples": [
           {
             "zh": "雨越下越大。",
             "pinyin": "Yǔ yuè xià yuè dà.",
             "vi": "Mưa càng rơi càng to.",
             "blank_target": "越下越大",
             "tokens": ["雨", "越", "下", "越", "大", "。"]
           }
         ]
       }
     ]
   }
