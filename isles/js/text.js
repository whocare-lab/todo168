// 群島的文字與航線。加一座島：這裡加一筆，再到 world.js 的 BUILD 加同名的造型。欄位說明見 isles/README.md
const A='https://whocare-lab.github.io/animation-lab/works/';
export const UI={
zh:{title:'光之群島',line:'一座島，一種光。搭車、搭船，或飛過去。',home:'回首頁',sta:'光之驛',snd:'放音樂',mute:'靜音',other:'EN',otherAria:'Switch to English',go:{train:'搭火車出發',ship:'搭船出發',plane:'搭飛機出發',balloon:'搭熱氣球出發'},by:{train:'火車',ship:'船',plane:'飛機',balloon:'熱氣球'},wait:'興建中',map:'看整片海',back:'‹ 回到群島',out:'另開'},
en:{title:'Isles of Light',line:'Go by rail, by sea or by air.',home:'Home',sta:'Station of Light',snd:'Play music',mute:'Mute',other:'中文',otherAria:'切換成中文',go:{train:'Take the train',ship:'Take the boat',plane:'Take the plane',balloon:'Take the balloon'},by:{train:'By rail',ship:'By sea',plane:'By air',balloon:'By balloon'},wait:'Under construction',map:'See the whole sea',back:'‹ Back to the isles',out:'New tab'}};
// by：train／ship／plane／balloon；url：抵達後打開的地方；inside：在群島裡打開（外部作品用）；at：島的位置 [x,z]；r：島的半徑
export const ISLES=[
{id:'jiufen',by:'train',url:'/light/',at:[-25,2],r:11,zh:{p:'九份',t:'露米山谷',d:'一道光切開整座山。〈枕著光飛翔〉的三十八件作品，就住在裂縫裡。'},en:{p:'Jiufen',t:'Lumi Valley',d:'One slit of light cuts a mountain open. The thirty-eight works of 枕著光飛翔 live inside.'}},
{id:'guishan',by:'ship',url:'/deep/',at:[24,8],r:9.5,zh:{p:'龜山島',t:'潮汐嶼',d:'屋頂像浪一樣捲起，入口在水面下。走進〈深海有光〉，從日出潛到海底，遇見一尾鯨。'},en:{p:'Guishan Island',t:'Marea',d:'The roof rolls like surf and the door is under water. In “Light, Far Down”, dive from sunrise to a whale on the seabed.'}},
{id:'hsinchu',by:'train',url:'/city/',at:[-21,-31],r:10,zh:{p:'新竹',t:'稜鏡城',d:'一叢長在海上的玻璃晶體，裡面藏著〈微光之城〉，比指甲還小。'},en:{p:'Hsinchu',t:'Prism City',d:'A cluster of glass crystals at sea, holding the City of Faint Lights, smaller than a fingernail.'}},
{id:'penghu',by:'plane',url:A+'cinema/',inside:1,at:[23,-27],r:10,zh:{p:'澎湖',t:'玄浪嶼',d:'玄武岩上停著三道捲起的浪。坐進〈浪花放映所〉，聽一首歌，看一支短片。'},en:{p:'Penghu',t:'Espuma',d:'Three breaking waves at rest on basalt columns. Sit inside the Wave Cinema for a song or a short film.'}},
{id:'books',by:'ship',url:A+'book-shelf/',inside:1,at:[2,-52],r:9,zh:{p:'蘭嶼',t:'弗利歐',d:'〈會長大的圖書館〉踮著腳站在草地上，屋頂像一本剛翻開的書。'},en:{p:'Orchid Island',t:'Folio',d:'The Growing Library stands on tiptoe above the grass, under a roof like a book just opened.'}},
{id:'canto',by:'balloon',url:'/canto/',at:[39,-55],r:9,zh:{p:'第六座島',t:'坎托嶼',d:'一把立在海上的豎琴。撥一撥光弦，石頭哥的五首歌就從海裡升起來。'},en:{p:'The sixth island',t:'Canto',d:'A harp standing in the sea. Touch a string of light and five songs rise from the water.'}}];
