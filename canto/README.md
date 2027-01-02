# 坎托嶼 https://todo168.org/canto/

第六座島，音樂館。十二根光弦從海面升起，歌在唱，弦就跟著震；手指撥弦有聲音（五聲音階，怎麼撥都好聽）。由光之群島搭熱氣球抵達。

直達：`/canto/#fly`、`#lamp`、`#sunset`、`#cape`、`#water`。

- `js/text.js`：歌單、中英文字、每首歌的天色
- `js/main.js`：海、天空、弦、撥弦聲音、播放
- `js/beat.js`：每首歌 12 段頻率的強弱，事先算好（每秒 15 格）。不在網頁即時分析，iPhone 開靜音鍵時歌曲仍照常播放
- 歌曲檔共用 `../home/song-<id>.mp3`

## 換成 Gemini 的圖片

每首歌兩張，放進 `art/`：`<id>-tall.webp`（9:16，1080×1920）、`<id>-wide.webp`（16:9，2048×1152）。**海平線要在離底部 42% 的高度**，畫面中間留空給光弦。放好後把 `text.js` 那首歌的 `pic:0` 改成 `pic:1`。

## 加一首歌

1. 放 `home/song-<id>.mp3`，音量約 -22 LUFS。
2. 在 `text.js` 的 `SONGS` 加一筆。
3. 執行 `python3 canto/beat.py`，重算 `beat.js`。
4. `index.html` 與 `main.js` 的 `?v=` 一起加 1；群島說明裡的「五首歌」也要改。
