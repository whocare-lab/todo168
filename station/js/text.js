// 文字與班次。新增一座藝廊，就在 LINES 加一張票
window.UI={zh:{title:'光之驛',isles:'看群島',home:'回首頁',line:'每一班車，都開往一處有光的地方。',snd:'放音樂',mute:'靜音',other:'EN',otherAria:'Switch to English',from:'光之驛',go:'剪票上車',one:'單程',nav:'選擇目的地'},
en:{title:'Station of Light',isles:'The isles',home:'Home',line:'Every train here is bound for somewhere with a light on.',snd:'Play music',mute:'Mute',other:'中文',otherAria:'切換成中文',from:'Station of Light',go:'Board',one:'Single',nav:'Choose a destination'}};
window.LINES=[
{url:'/light/',dir:-1,zh:{to:'露米山谷',t:'枕著光飛翔',d:'走進九份的山裡，看三十八件作品在石壁之間發光。',say:'開往露米山谷的列車，進站了。'},en:{to:'Lumi Valley',t:'枕著光飛翔',d:'Walk into a mountain in Jiufen, where thirty-eight works glow among the rock.',say:'The train for Lumi Valley is arriving.'}},
{url:'/deep/',dir:1,zh:{to:'潮汐嶼',t:'深海有光',d:'從龜山島日出潛到海底，遇見一尾由文字組成的鯨。',say:'開往潮汐嶼的列車，進站了。'},en:{to:'Marea',t:'Light, Far Down',d:'Dive from a Guishan Island sunrise to the seabed, past a whale made of words.',say:'The train for Marea is arriving.'}},
{url:'/city/',dir:-1,zh:{to:'稜鏡城',t:'微光之城',d:'新竹海邊，一座比指甲還小的城，街道都是光。',say:'開往稜鏡城的列車，進站了。'},en:{to:'Prism City',t:'City of Faint Lights',d:'Off Hsinchu, a city smaller than a fingernail, its streets made of light.',say:'The train for Prism City is arriving.'}}];
