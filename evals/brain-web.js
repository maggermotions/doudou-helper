(function () {
function table(a, b) { var m = {}, x = Array.from(a), y = Array.from(b); x.forEach(function (c, i) { m[c] = y[i]; }); return function (s) { return Array.from(String(s || '')).map(function (c) { return m[c] || c; }).join(''); }; }
var toSimplified = table("㠏㩜䊷䋙䋻䝼䬗䯀䰾䱽䲁䶧丟並乾亂亙亞佇佈佔併來侖侶侷俁係俔俠俬俱倀倆倈倉個們倖倣倫偉側偵偽傑傖傘備傢傭傯傳傴債傷傾僂僅僇僉僑僕僞僥僨僱價儀儂億儈儉儐儔儕儘償優儲儷儸儺儻儼兇兌兒兗內兩冊冪凈凍凜凱別刪剄則剋剎剗剛剝剮剴創剷劃劇劉劊劌劍劏劑劚勁動勗務勛勝勞勢勩勱勳勵勸勻匭匯匱區協卹卻厙厠厭厲厴參叄叢吒吢吳吶呂咷咼員唄唚唸問啓啞啟啢喎喚喨喪喫喬單喲嗆嗇嗊嗎嗚嗩嗶嘆嘍嘔嘖嘗嘜嘩嘮嘯嘰嘵嘸嘽噓噚噝噠噥噦噯噲噴噸噹嚀嚇嚌嚐嚕嚙嚥嚦嚨嚮嚲嚳嚴嚶囀囁囂囅囈囉囍囑囓囪圇國圍園圓圖團垵埡埰執堅堊堖堝堯報場塊塋塏塒塗塚塢塤塵塹墊墜墮墳墻墾壇壋壎壓壘壙壚壜壞壟壠壢壩壯壺壼壽夠夢夥夾奐奧奩奪奬奮奼妝姊姍姦姪娛婁婦婭媧媯媼媽嫋嫗嫵嫻嫿嬀嬈嬋嬌嬙嬝嬡嬤嬪嬰嬸孃孌孫學孿宮寢實寧審寫寬寵寶尅將專尋對導尷屆屍屓屜屢層屨屬岡峴島峽崍崑崗崙崢崬嵐嶁嶄嶇嶔嶗嶠嶢嶧嶮嶴嶸嶺嶼巋巒巔巖巰帥師帳帶幀幃幗幘幟幣幫幬幹幾庫廁廂廄廈廚廝廟廠廡廢廣廩廬廳廻弒弔弳張強彆彈彌彎彙彞彥彿後徑從徠復徬徵徹恆恥悅悞悳悵悶悽惡惱惲惻愛愜愨愴愷愾慄慇態慍慘慚慟慣慤慪慫慮慳慶慼慾憂憊憐憑憒憚憤憫憮憲憶懃懇應懌懍懞懟懣懨懮懲懶懷懸懺懼懾戀戇戔戧戩戰戱戲戶拋挩挾捨捫捲掃掄掗掙掛採揀揚換揮搆損搖搗搥搧搨搵搶搾摀摑摜摟摯摳摶摺摻撈撏撐撓撚撝撟撢撣撥撫撲撳撻撾撿擁擄擇擊擋擓擔據擠擣擬擯擰擱擲擴擷擺擻擼擾攄攆攏攔攖攙攛攜攝攢攣攤攪攬敗敘敵數斂斃斕斬斷於昇時晉晝暈暉暘暢暫暱曄曆曇曉曏曖曠曨曬書會朧東枒柵桿梔梘條梟梲棄棖棗棟棧棲棶椏楊楓楨業極榖榪榮榲榿構槍槓槖槤槧槨槳樁樂樅樑樓標樞樣樸樹樺橈橋機橢橫檁檉檔檜檝檟檢檣檮檯檳檸檻櫃櫓櫚櫛櫝櫞櫟櫥櫧櫨櫪櫫櫬櫱櫳櫸櫺櫻欄權欏欒欖欞欵欽歎歐歛歟歡歲歷歸歿殘殞殤殨殫殮殯殰殲殺殼毀毆毬毿氂氈氌氣氫氬氳氹氾汎汙決沍沒沖況洩洶浹涇涼淒淚淥淨淪淵淶淺渙減渦測渾湊湞湧湯溈準溝溫溼滄滅滌滎滬滯滲滷滸滻滾滿漁漚漢漣漬漲漵漸漿潁潑潔潙潛潤潯潰潷潿澀澆澇澗澠澤澦澩澮澱濁濃濕濘濟濤濫濬濰濱濺濼濾瀅瀆瀇瀉瀋瀏瀕瀘瀝瀟瀠瀦瀧瀨瀰瀲瀾灃灄灑灕灘灝灠灣灤灧災為烏烴無煉煒煙煢煥煩煬煱熅熒熗熱熲熾燁燄燈燉燐燒燙燜營燦燬燭燴燶燻燼燾燿爍爐爛爭爲爺爾牀牆牋牘牽犖犢犧狀狹狽猙猶猻獁獃獄獅獎獨獪獫獮獰獱獲獵獷獸獺獻獼玀現琺琿瑋瑒瑣瑤瑩瑪瑯瑲璉璣璦璫環璽瓊瓏瓔瓚甌甕產産畝畢畫異當疇疊痀痙痠痾瘂瘋瘍瘓瘞瘡瘧瘮瘲瘺瘻療癆癇癉癒癘癟癡癢癤癥癧癩癬癭癮癰癱癲發皁皚皰皸皺盃盜盞盡監盤盧盪眞眥眾睏睜睞睪瞇瞘瞜瞞瞭瞶瞼矓矚矯砲硏硜硤硨硯碩碭碸確碼磑磚磣磧磯磽礆礎礙礡礦礪礫礬礮礱祕祿禍禎禕禡禦禪禮禰禱禿秈稅稈稏稜稟種稱穀穌積穎穠穡穢穩穫穭窩窪窮窯窵窶窺竄竅竇竈竊竪競筆筍筧筴箇箋箎箏箝節範築篋篔篤篩篳簀簆簍簞簡簣簫簷簹簽簾籃籌籐籙籜籟籠籤籩籪籬籮籲粧粵糝糞糧糰糲糴糶糹糾紀紂約紅紆紇紈紉紋納紐紓純紕紖紗紘紙級紛紜紝紡紬紮細紱紲紳紵紹紺紼紿絀終絃組絅絆絎結絕絛絝絞絡絢給絨絰統絲絳絶絹綁綃綆綈綉綌綏綐綑經綜綞綠綢綣綫綬維綯綰綱網綳綴綵綸綹綺綻綽綾綿緄緇緊緋緑緒緓緔緗緘緙線緝緞締緡緣緦編緩緬緯緱緲練緶緹緻縈縉縊縋縐縑縕縗縛縝縞縟縣縧縫縭縮縱縲縳縴縵縶縷縹總績繃繅繆繒織繕繚繞繡繢繩繪繫繭繮繯繰繳繸繹繼繽繾繿纈纊續纍纏纓纔纖纘纜缽罈罌罎罣罰罵罷羅羆羈羋羣羥羨義羶習翫翹翺耬耮聖聞聯聰聲聳聵聶職聹聽聾肅脅脈脛脣脫脹腎腖腡腦腫腳腸膃膚膠膩膽膾膿臉臍臏臘臚臟臠臢臥臨臺與興舉舊舖艙艤艦艫艱艷芻苎苧茲荊荳莊莖莢莧菓華菸萇萊萬萵葉葒著葤葦葯葷蒐蒓蒔蒞蒼蓀蓆蓋蓮蓯蓽蔔蔞蔣蔥蔦蔭蔴蕁蕆蕎蕒蕓蕕蕘蕢蕩蕪蕭蕷薀薈薊薌薑薔薘薟薦薩薳薴薺藉藍藎藝藥藪藴藶藷藹藺蘄蘆蘇蘊蘋蘚蘞蘢蘭蘺蘿虆處虛虜號虧虯蛺蛻蜆蝕蝟蝦蝨蝸螄螞螢螮螻螿蟄蟈蟎蟣蟬蟯蟲蟶蟻蠅蠆蠍蠐蠑蠔蠟蠣蠧蠨蠱蠶蠻衆衊術衚衛衝袞袴裊裏補裝裡製複褌褘褲褳褸褻襇襏襖襝襠襤襪襬襯襲覈見覎規覓視覘覡覥覦親覬覯覲覷覺覽覿觀觴觶觸訁訂訃計訊訌討訐訒訓訕訖託記訛訝訟訢訣訥訩訪設許訴訶診註証詁詆詎詐詒詔評詖詗詘詛詞詠詡詢詣試詩詫詬詭詮詰話該詳詵詼詿誄誅誆誇誌認誑誒誕誘誚語誠誡誣誤誥誦誨說説誰課誶誹誼誾調諂諄談諉請諍諏諑諒論諗諛諜諝諞諡諢諤諦諧諫諭諮諱諳諶諷諸諺諼諾謀謁謂謄謅謊謎謐謔謖謗謙謚講謝謠謡謨謫謬謭謳謹謾譁譅證譎譏譖識譙譚譜譟譫譯議譴護譸譽譾讀變讌讎讒讓讕讖讚讜讞豈豎豐豔豬豶貍貓貙貝貞貟負財貢貧貨販貪貫責貯貰貲貳貴貶買貸貺費貼貽貿賀賁賂賃賄賅資賈賊賑賒賓賕賙賚賜賞賠賡賢賣賤賦賧質賫賬賭賰賴賵賸賺賻購賽賾贄贅贇贈贊贋贍贏贐贓贔贖贗贛贜赬趕趙趨趲跡跤跼踐踡踰踴蹌蹕蹟蹣蹤蹧蹺躂躉躊躋躍躑躒躓躕躚躡躥躦躪軀車軋軌軍軑軒軔軛軟軤軫軲軸軹軺軻軼軾較輅輇輈載輊輒輓輔輕輛輜輝輞輟輥輦輩輪輬輯輳輸輻輾輿轀轂轄轅轆轉轍轎轔轝轟轡轢轤辦辭辮辯農迴逕這連週進遊運過達違遙遜遞遠適遯遲遷選遺遼邁還邇邊邏邐郟郵鄆鄉鄒鄔鄖鄧鄭鄰鄲鄴鄶鄺酇酈醃醖醜醞醫醬醱醼釀釁釃釅釋釐釒釓釔釕釗釘釙針釣釤釦釧釩釵釷釹釺鈀鈁鈃鈄鈈鈉鈍鈎鈐鈑鈒鈔鈕鈞鈣鈥鈦鈧鈮鈰鈳鈴鈷鈸鈹鈺鈽鈾鈿鉀鉅鉈鉉鉋鉍鉑鉕鉗鉚鉛鉞鉢鉤鉦鉬鉭鉶鉸鉺鉻鉿銀銃銅銍銑銓銖銘銚銛銜銠銣銥銦銨銩銪銫銬銱銲銳銷銹銻銼鋁鋃鋅鋇鋌鋏鋒鋙鋝鋟鋣鋤鋥鋦鋨鋩鋪鋭鋮鋯鋰鋱鋶鋸鋼錁錄錆錇錈錏錐錒錕錘錙錚錛錟錠錡錢錦錨錩錫錮錯録錳錶錸鍀鍁鍃鍆鍇鍈鍊鍋鍍鍔鍘鍚鍛鍠鍤鍥鍩鍬鍰鍵鍶鍺鍾鎂鎄鎇鎊鎔鎖鎗鎘鎚鎛鎡鎢鎣鎦鎧鎩鎪鎬鎮鎰鎲鎳鎵鎸鎿鏃鏇鏈鏌鏍鏐鏑鏗鏘鏜鏝鏞鏟鏡鏢鏤鏨鏰鏵鏷鏹鏽鐃鐋鐐鐒鐓鐔鐘鐙鐝鐠鐦鐧鐨鐫鐮鐲鐳鐵鐶鐸鐺鐿鑄鑊鑌鑑鑒鑔鑕鑞鑠鑣鑥鑭鑰鑱鑲鑷鑹鑼鑽鑾鑿钁長門閂閃閆閈閉開閌閎閏閑閒間閔閘閡関閣閥閧閨閩閫閬閭閱閲閶閹閻閼閽閾閿闃闆闇闈闊闋闌闍闐闒闓闔闕闖闘關闞闠闡闢闤闥阨阪陘陝陞陣陰陳陸陽隄隉隊階隕際隨險隱隴隸隻雋雖雙雛雜雞離難雲電霑霢霧霽靂靄靈靚靜靦靨靷鞀鞏鞝鞽韁韃韉韋韌韍韓韙韜韞韮韻響頁頂頃項順頇須頊頌頎頏預頑頒頓頗領頜頡頤頦頭頮頰頲頴頷頸頹頻頽顆題額顎顏顒顓顔願顙顛類顢顥顧顫顬顯顰顱顳顴風颭颮颯颱颳颶颸颺颻颼飀飄飆飈飛飠飢飣飥飩飪飫飭飯飲飴飼飽飾飿餃餄餅餉養餌餎餏餑餒餓餕餖餘餚餛餜餞餡館餬餱餳餵餶餷餺餼餽餾餿饁饃饅饈饉饊饋饌饑饒饗饜饞饢馬馭馮馱馳馴馹駁駐駑駒駔駕駘駙駛駝駟駡駢駭駰駱駸駿騁騂騅騌騍騎騏騖騙騤騧騫騭騮騰騶騷騸騾驀驁驂驃驄驅驊驌驍驏驕驗驚驛驟驢驤驥驦驪驫骯髏髒體髕髖髮鬀鬆鬍鬚鬢鬥鬧鬨鬩鬭鬮鬱魎魘魚魛魢魨魯魴魷魺鮁鮃鮊鮋鮍鮎鮐鮑鮒鮓鮚鮜鮝鮞鮦鮪鮫鮭鮮鮳鮶鮺鯀鯁鯇鯉鯊鯒鯔鯕鯖鯛鯝鯡鯢鯤鯧鯨鯪鯫鯰鯴鯷鯽鯿鰁鰂鰃鰈鰉鰍鰏鰐鰒鰓鰜鰟鰠鰣鰥鰨鰩鰭鰮鰱鰲鰳鰵鰷鰹鰺鰻鰼鰾鱂鱅鱈鱉鱒鱔鱖鱗鱘鱝鱟鱠鱣鱤鱧鱨鱭鱯鱷鱸鱺鳥鳧鳩鳬鳲鳳鳴鳶鳾鴆鴇鴉鴒鴕鴛鴝鴞鴟鴣鴦鴨鴯鴰鴴鴷鴻鴿鵁鵂鵃鵐鵑鵒鵓鵜鵝鵠鵡鵪鵬鵮鵯鵲鵷鵾鶄鶇鶉鶊鶓鶖鶘鶚鶡鶥鶩鶪鶬鶯鶲鶴鶹鶺鶻鶼鷀鷁鷂鷄鷈鷊鷓鷖鷗鷙鷚鷥鷦鷫鷯鷲鷳鷸鷹鷺鷽鷿鸂鸇鸌鸏鸕鸘鸚鸛鸝鸞鹵鹹鹺鹼鹽麗麤麥麩麯麵麼麽黃黌點黨黲黴黶黷黽黿鼇鼈鼉鼕鼴齊齋齎齏齒齔齕齗齙齜齟齠齡齣齦齧齩齪齬齲齶齷龍龎龐龔龕龜", "㟆㨫䌶䌺䌾䞍扬䯅鲃䲝鳚咬丢并干乱亘亚伫布占并来仑侣局俣系伣侠私具伥俩俫仓个们幸仿伦伟侧侦伪杰伧伞备家佣偬传伛债伤倾偻仅戮佥侨仆伪侥偾雇价仪侬亿侩俭傧俦侪尽偿优储俪㑩傩傥俨凶兑儿兖内两册幂净冻凛凯别删刭则克刹刬刚剥剐剀创铲划剧刘刽刿剑㓥剂㔉劲动勖务勋胜劳势勚劢勋励劝匀匦汇匮区协恤却厍厕厌厉厣参叁丛咤吣吴呐吕啕呙员呗吣念问启哑启唡㖞唤亮丧吃乔单哟呛啬唝吗呜唢哔叹喽呕啧尝唛哗唠啸叽哓呒啴嘘㖊咝哒哝哕嗳哙喷吨当咛吓哜尝噜啮咽呖咙向亸喾严嘤啭嗫嚣冁呓啰禧嘱啮囱囵国围园圆图团埯垭采执坚垩垴埚尧报场块茔垲埘涂冢坞埙尘堑垫坠堕坟墙垦坛垱埙压垒圹垆坛坏垄垅坜坝壮壶壸寿够梦伙夹奂奥奁夺奖奋姹妆姐姗奸侄娱娄妇娅娲妫媪妈袅妪妩娴婳妫娆婵娇嫱袅嫒嬷嫔婴婶娘娈孙学孪宫寝实宁审写宽宠宝克将专寻对导尴届尸屃屉屡层屦属冈岘岛峡崃昆岗仑峥岽岚嵝崭岖嵚崂峤峣峄崄岙嵘岭屿岿峦巅岩巯帅师帐带帧帏帼帻帜币帮帱干几库厕厢厩厦厨厮庙厂庑废广廪庐厅回弑吊弪张强别弹弥弯汇彝彦佛后径从徕复彷征彻恒耻悦悮德怅闷凄恶恼恽恻爱惬悫怆恺忾栗殷态愠惨惭恸惯悫怄怂虑悭庆戚欲忧惫怜凭愦惮愤悯怃宪忆勤恳应怿懔蒙怼懑恹忧惩懒怀悬忏惧慑恋戆戋戗戬战戯戏户抛捝挟舍扪卷扫抡挜挣挂采拣扬换挥构损摇捣捶扇拓揾抢榨捂掴掼搂挚抠抟折掺捞挦撑挠捻㧑挢掸掸拨抚扑揿挞挝捡拥掳择击挡㧟担据挤捣拟摈拧搁掷扩撷摆擞撸扰摅撵拢拦撄搀撺携摄攒挛摊搅揽败叙敌数敛毙斓斩断于升时晋昼晕晖旸畅暂昵晔历昙晓向暧旷昽晒书会胧东丫栅杆栀枧条枭棁弃枨枣栋栈栖梾桠杨枫桢业极谷杩荣榅桤构枪杠橐梿椠椁桨桩乐枞梁楼标枢样朴树桦桡桥机椭横檩柽档桧楫槚检樯梼台槟柠槛柜橹榈栉椟橼栎橱槠栌枥橥榇蘖栊榉棂樱栏权椤栾榄棂款钦叹欧敛欤欢岁历归殁残殒殇㱮殚殓殡㱩歼杀壳毁殴球毵牦毡氇气氢氩氲凼泛泛污决冱没冲况泄汹浃泾凉凄泪渌净沦渊涞浅涣减涡测浑凑浈涌汤沩准沟温湿沧灭涤荥沪滞渗卤浒浐滚满渔沤汉涟渍涨溆渐浆颍泼洁沩潜润浔溃滗涠涩浇涝涧渑泽滪泶浍淀浊浓湿泞济涛滥浚潍滨溅泺滤滢渎㲿泻沈浏濒泸沥潇潆潴泷濑弥潋澜沣滠洒漓滩灏漤湾滦滟灾为乌烃无炼炜烟茕焕烦炀㶽煴荧炝热颎炽烨焰灯炖磷烧烫焖营灿毁烛烩㶶熏烬焘耀烁炉烂争为爷尔床墙笺牍牵荦犊牺状狭狈狰犹狲犸呆狱狮奖独狯猃狝狞㺍获猎犷兽獭献猕猡现珐珲玮玚琐瑶莹玛琅玱琏玑瑷珰环玺琼珑璎瓒瓯瓮产产亩毕画异当畴叠佝痉酸疴痖疯疡痪瘗疮疟瘆疭瘘瘘疗痨痫瘅愈疠瘪痴痒疖症疬癞癣瘿瘾痈瘫癫发皂皑疱皲皱杯盗盏尽监盘卢荡真眦众困睁睐睾眯眍䁖瞒了瞆睑眬瞩矫炮研硁硖砗砚硕砀砜确码硙砖碜碛矶硗硷础碍礴矿砺砾矾炮砻秘禄祸祯祎祃御禅礼祢祷秃籼税秆䅉棱禀种称谷稣积颖秾穑秽稳获稆窝洼穷窑窎窭窥窜窍窦灶窃竖竞笔笋笕䇲个笺篪筝钳节范筑箧筼笃筛筚箦筘篓箪简篑箫檐筜签帘篮筹藤箓箨籁笼签笾簖篱箩吁妆粤糁粪粮团粝籴粜纟纠纪纣约红纡纥纨纫纹纳纽纾纯纰纼纱纮纸级纷纭纴纺䌷扎细绂绁绅纻绍绀绋绐绌终弦组䌹绊绗结绝绦绔绞络绚给绒绖统丝绛绝绢绑绡绠绨绣绤绥䌼捆经综缍绿绸绻线绶维绹绾纲网绷缀彩纶绺绮绽绰绫绵绲缁紧绯绿绪绬绱缃缄缂线缉缎缔缗缘缌编缓缅纬缑缈练缏缇致萦缙缢缒绉缣缊缞缚缜缟缛县绦缝缡缩纵缧䌸纤缦絷缕缥总绩绷缫缪缯织缮缭绕绣缋绳绘系茧缰缳缲缴䍁绎继缤缱䍀缬纩续累缠缨才纤缵缆钵坛罂坛挂罚骂罢罗罴羁芈群羟羡义膻习玩翘翱耧耢圣闻联聪声耸聩聂职聍听聋肃胁脉胫唇脱胀肾胨脶脑肿脚肠腽肤胶腻胆脍脓脸脐膑腊胪脏脔臜卧临台与兴举旧铺舱舣舰舻艰艳刍苧苎兹荆豆庄茎荚苋果华烟苌莱万莴叶荭着荮苇药荤搜莼莳莅苍荪席盖莲苁荜卜蒌蒋葱茑荫麻荨蒇荞荬芸莸荛蒉荡芜萧蓣蕰荟蓟芗姜蔷荙莶荐萨䓕苧荠借蓝荩艺药薮蕴苈薯蔼蔺蕲芦苏蕴苹藓蔹茏兰蓠萝蔂处虚虏号亏虬蛱蜕蚬蚀猬虾虱蜗蛳蚂萤䗖蝼螀蛰蝈螨虮蝉蛲虫蛏蚁蝇虿蝎蛴蝾蚝蜡蛎蠹蟏蛊蚕蛮众蔑术胡卫冲衮绔袅里补装里制复裈袆裤裢褛亵裥袯袄裣裆褴袜䙓衬袭核见觃规觅视觇觋觍觎亲觊觏觐觑觉览觌观觞觯触讠订讣计讯讧讨讦讱训讪讫托记讹讶讼䜣诀讷讻访设许诉诃诊注证诂诋讵诈诒诏评诐诇诎诅词咏诩询诣试诗诧诟诡诠诘话该详诜诙诖诔诛诓夸志认诳诶诞诱诮语诚诫诬误诰诵诲说说谁课谇诽谊訚调谄谆谈诿请诤诹诼谅论谂谀谍谞谝谥诨谔谛谐谏谕谘讳谙谌讽诸谚谖诺谋谒谓誊诌谎谜谧谑谡谤谦谥讲谢谣谣谟谪谬谫讴谨谩哗䜧证谲讥谮识谯谭谱噪谵译议谴护诪誉谫读变䜩雠谗让谰谶赞谠谳岂竖丰艳猪豮狸猫䝙贝贞贠负财贡贫货贩贪贯责贮贳赀贰贵贬买贷贶费贴贻贸贺贲赂赁贿赅资贾贼赈赊宾赇赒赉赐赏赔赓贤卖贱赋赕质赍账赌䞐赖赗剩赚赙购赛赜贽赘赟赠赞赝赡赢赆赃赑赎赝赣赃赪赶赵趋趱迹交局践蜷逾踊跄跸迹蹒踪糟跷跶趸踌跻跃踯跞踬蹰跹蹑蹿躜躏躯车轧轨军轪轩轫轭软轷轸轱轴轵轺轲轶轼较辂辁辀载轾辄挽辅轻辆辎辉辋辍辊辇辈轮辌辑辏输辐辗舆辒毂辖辕辘转辙轿辚舆轰辔轹轳办辞辫辩农回迳这连周进游运过达违遥逊递远适遁迟迁选遗辽迈还迩边逻逦郏邮郓乡邹邬郧邓郑邻郸邺郐邝酂郦腌酝丑酝医酱酦宴酿衅酾酽释厘钅钆钇钌钊钉钋针钓钐扣钏钒钗钍钕钎钯钫钘钭钚钠钝钩钤钣钑钞钮钧钙钬钛钪铌铈钶铃钴钹铍钰钸铀钿钾钜铊铉铇铋铂钷钳铆铅钺钵钩钲钼钽铏铰铒铬铪银铳铜铚铣铨铢铭铫铦衔铑铷铱铟铵铥铕铯铐铞焊锐销锈锑锉铝锒锌钡铤铗锋铻锊锓铘锄锃锔锇铓铺锐铖锆锂铽锍锯钢锞录锖锫锩铔锥锕锟锤锱铮锛锬锭锜钱锦锚锠锡锢错录锰表铼锝锨锪钔锴锳炼锅镀锷铡钖锻锽锸锲锘锹锾键锶锗钟镁锿镅镑镕锁枪镉锤镈镃钨蓥镏铠铩锼镐镇镒镋镍镓镌镎镞镟链镆镙镠镝铿锵镗镘镛铲镜镖镂錾镚铧镤镪锈铙铴镣铹镦镡钟镫镢镨锎锏镄镌镰镯镭铁镮铎铛镱铸镬镔鉴鉴镲锧镴铄镳镥镧钥镵镶镊镩锣钻銮凿䦆长门闩闪闫闬闭开闶闳闰闲闲间闵闸阂关阁阀哄闺闽阃阆闾阅阅阊阉阎阏阍阈阌阒板暗闱阔阕阑阇阗阘闿阖阙闯斗关阚阓阐辟阛闼厄坂陉陕升阵阴陈陆阳堤陧队阶陨际随险隐陇隶只隽虽双雏杂鸡离难云电沾霡雾霁雳霭灵靓静腼靥纼鼗巩绱鞒缰鞑鞯韦韧韨韩韪韬韫韭韵响页顶顷项顺顸须顼颂颀颃预顽颁顿颇领颌颉颐颏头颒颊颋颕颔颈颓频颓颗题额颚颜颙颛颜愿颡颠类颟颢顾颤颥显颦颅颞颧风飐飑飒台刮飓飔飏飖飕飗飘飙飚飞饣饥饤饦饨饪饫饬饭饮饴饲饱饰饳饺饸饼饷养饵饹饻饽馁饿馂饾余肴馄馃饯馅馆糊糇饧喂馉馇馎饩馈馏馊馌馍馒馐馑馓馈馔饥饶飨餍馋馕马驭冯驮驰驯驲驳驻驽驹驵驾骀驸驶驼驷骂骈骇骃骆骎骏骋骍骓骔骒骑骐骛骗骙䯄骞骘骝腾驺骚骟骡蓦骜骖骠骢驱骅骕骁骣骄验惊驿骤驴骧骥骦骊骉肮髅脏体髌髋发剃松胡须鬓斗闹哄阋斗阄郁魉魇鱼鱽鱾鲀鲁鲂鱿鲄鲅鲆鲌鲉鲏鲇鲐鲍鲋鲊鲒鲘鲞鲕鲖鲔鲛鲑鲜鲓鲪鲝鲧鲠鲩鲤鲨鲬鲻鲯鲭鲷鲴鲱鲵鲲鲳鲸鲮鲰鲶鲺鳀鲫鳊鳈鲗鳂鲽鳇鳅鲾鳄鳆鳃鳒鳑鳋鲥鳏鳎鳐鳍鳁鲢鳌鳓鳘鲦鲣鲹鳗鳛鳔鳉鳙鳕鳖鳟鳝鳜鳞鲟鲼鲎鲙鳣鳡鳢鲿鲚鳠鳄鲈鲡鸟凫鸠凫鸤凤鸣鸢䴓鸩鸨鸦鸰鸵鸳鸲鸮鸱鸪鸯鸭鸸鸹鸻䴕鸿鸽䴔鸺鸼鹀鹃鹆鹁鹈鹅鹄鹉鹌鹏鹐鹎鹊鹓鹍䴖鸫鹑鹒鹋鹙鹕鹗鹖鹛鹜䴗鸧莺鹟鹤鹠鹡鹘鹣鹚鹢鹞鸡䴘鹝鹧鹥鸥鸷鹨鸶鹪鹔鹩鹫鹇鹬鹰鹭鸴䴙㶉鹯鹱鹲鸬鹴鹦鹳鹂鸾卤咸鹾碱盐丽粗麦麸曲面么么黄黉点党黪霉黡黩黾鼋鳌鳖鼍冬鼹齐斋赍齑齿龀龁龂龅龇龃龆龄出龈啮咬龊龉龋腭龌龙厐庞龚龛龟");
var toTraditional = table("㑩㓥㔉㖊㖞㟆㧑㧟㨫㱩㱮㲿㶉㶶㶽㺍䁖䅉䇲䌶䌷䌸䌹䌺䌼䌽䌾䍀䍁䓕䗖䙓䜣䜧䜩䝙䞍䞐䩄䯄䯅䲝䴓䴔䴕䴖䴗䴘䴙万与丑专业丛东丝丢两严丧个丰临为丽举么义乌乐乔习乡书买乱争于亏云亘亚产亩亲亵亸亿仅仆从仑仓仪们价众优会伛伞伟传伣伤伥伦伧伪伫体佣佥侠侣侥侦侧侨侩侪侬俣俦俨俩俪俫俭债倾偬偻偾偿傥傧储傩儿兑兖党兰关兴兹养兽冁内冈册写军农冯冲决况冻净凄凉减凑凛几凤凫凭凯击凿刍刘则刚创删别刬刭刹刽刿剀剂剐剑剥剧劝办务劢动励劲劳势勋勚匀匦匮区医华协单卖占卢卤卧卫却厂厅历厉压厌厍厐厕厘厢厣厦厨厩厮县叁参双发变叙叠叶号叹叽后吓吕吗吣吨听启吴呐呒呓呕呖呗员呙呛呜咏咙咛咝咤响哑哒哓哔哕哗哙哜哝哟唛唝唠唡唢唤啧啬啭啮啰啴啸喂喷喽喾嗫嗳嘘嘤嘱噜嚣团园囱围囵国图圆圣圹场坂坏块坚坛坜坝坞坟坠垄垅垆垒垦垩垫垭垱垲垴埘埙埚埯堑堕墙壮声壳壶壸处备复够头夸夹夺奁奂奋奖奥妆妇妈妩妪妫姗姹娄娅娆娇娈娱娲娴婳婴婵婶媪嫒嫔嫱嬷孙学孪宁宝实宠审宪宫宽宾寝对寻导寿将尔尘尝尧尴尸尽层屃屉届属屡屦屿岁岂岖岗岘岙岚岛岭岽岿峄峡峣峤峥峦崂崃崄崭嵘嵚嵝巅巩巯币帅师帏帐帘帜带帧帮帱帻帼幂干并广庄庆庐庑库应庙庞废廪开异弃弑张弥弪弯弹强归当录彦彷彻征径徕忆忏忧忾怀态怂怃怄怅怆怜总怼怿恋恒恳恶恸恹恺恻恼恽悦悫悬悭悮悯惊惧惨惩惫惬惭惮惯愠愤愦愿慑懑懒懔戆戋戏戗战戬戯户扑执扩扪扫扬扰抚抛抟抠抡抢护报担拟拢拣拥拦拧拨择挂挚挛挜挝挞挟挠挡挢挣挤挥挦挽捝捞损捡换捣据掳掴掷掸掺掼揽揾揿搀搁搂搅携摄摅摆摇摈摊撄撑撵撷撸撺擞攒敌敛数斋斓斗斩断无旧时旷旸昙昵昼昽显晋晒晓晔晕晖暂暧术朴机杀杂权杆杠条来杨杩杰极构枞枢枣枥枧枨枪枫枭柜柠柽栀栅标栈栉栊栋栌栎栏树栖样栾桠桡桢档桤桥桦桧桨桩梦梼梾梿检棁棂棱椁椟椠椤椭楼榄榅榇榈榉槚槛槟槠横樯樱橥橱橹橼檩欢欤欧歼殁殇残殒殓殚殡殴毁毂毕毙毡毵氇气氢氩氲汇汉汤汹沉沟没沣沤沥沦沧沩沪泄泞泪泶泷泸泺泻泼泽泾洁洒洼浃浅浆浇浈浊测浍济浏浐浑浒浓浔涂涌涛涝涞涟涠涡涣涤润涧涨涩淀渊渌渍渎渐渑渔渖渗温湾湿溃溅溆滗滚滞滟滠满滢滤滥滦滨滩滪漓漤潆潇潋潍潜潴澜濑濒灏灭灯灵灾灿炀炉炖炜炝点炼炽烁烂烃烛烟烦烧烨烩烫烬热焕焖焘煴爱爷牍牦牵牺犊状犷犸犹狈狝狞独狭狮狯狰狱狲猃猎猕猡猪猫猬献獭玑玚玛玮环现玱玺珐珑珰珲琏琐琼瑶瑷璎瓒瓮瓯电画畅畴疖疗疟疠疡疬疭疮疯疱疴痈痉痒痖痨痪痫瘅瘆瘗瘘瘪瘫瘾瘿癞癣癫皑皱皲盏盐监盖盗盘眍眦眬着睁睐睑睾瞆瞒瞩矫矶矾矿砀码砖砗砚砜砺砻砾础硁硕硖硗硙确硷碍碛碜碱礴礼祃祎祢祯祷祸禀禄禅离秃秆种积称秽秾稆税稣稳穑穷窃窍窎窑窜窝窥窦窭竖竞笃笋笔笕笺笼笾筑筚筛筜筝筹筼签简箓箦箧箨箩箪箫篑篓篮篱簖籁籴类籼粜粝粤粪粮糁糇紧絷纟纠纡红纣纤纥约级纨纩纪纫纬纭纮纯纰纱纲纳纴纵纶纷纸纹纺纻纼纽纾线绀绁绂练组绅细织终绉绊绋绌绍绎经绐绑绒结绔绕绖绗绘给绚绛络绝绞统绠绡绢绣绤绥绦继绨绩绪绫绬续绮绯绰绱绲绳维绵绶绷绸绹绺绻综绽绾绿缀缁缂缃缄缅缆缇缈缉缊缋缌缍缎缏缑缒缓缔缕编缗缘缙缚缛缜缝缞缟缠缡缢缣缤缥缦缧缨缩缪缫缬缭缮缯缰缱缲缳缴缵罂网罗罚罢罴羁羟羡翘耢耧耸耻聂聋职聍联聩聪肃肠肤肮肾肿胀胁胆胜胧胨胪胫胶脉脍脏脐脑脓脔脚脱脶脸腊腌腭腻腽腾膑膻臜舆舍舣舰舱舻艰艳艺节芈芗芜芦苁苇苈苋苌苍苎苏苧苹范茎茏茑茔茕茧荆荐荙荚荛荜荞荟荠荡荣荤荥荦荧荨荩荪荫荬荭荮药莅莱莲莳莴莶获莸莹莺莼萝萤营萦萧萨葱蒇蒉蒋蒌蓝蓟蓠蓣蓥蓦蔂蔷蔹蔺蔼蕰蕲蕴薮藓蘖虏虑虚虫虬虮虱虽虾虿蚀蚁蚂蚕蚝蚬蛊蛎蛏蛮蛰蛱蛲蛳蛴蜕蜗蜡蝇蝈蝉蝎蝼蝾螀螨蟏衅衔补衬衮袄袅袆袜袭袯装裆裈裢裣裤裥褛褴见观觃规觅视觇览觉觊觋觌觍觎觏觐觑觞触觯訚誉誊讠计订讣认讥讦讧讨让讪讫讬训议讯记讱讲讳讴讵讶讷许讹论讻讼讽设访诀证诂诃评诅识诇诈诉诊诋诌词诎诏诐译诒诓诔试诖诗诘诙诚诛诜话诞诟诠诡询诣诤该详诧诨诩诪诫诬语诮误诰诱诲诳说诵诶请诸诹诺读诼诽课诿谀谁谂调谄谅谆谇谈谊谋谌谍谎谏谐谑谒谓谔谕谖谗谘谙谚谛谜谝谞谟谠谡谢谣谤谥谦谧谨谩谪谫谬谭谮谯谰谱谲谳谴谵谶豮贝贞负贠贡财责贤败账货质贩贪贫贬购贮贯贰贱贲贳贴贵贶贷贸费贺贻贼贽贾贿赀赁赂赃资赅赆赇赈赉赊赋赌赍赎赏赐赑赒赓赔赕赖赗赘赙赚赛赜赝赞赟赠赡赢赣赪赵赶趋趱趸跃跄跞践跶跷跸跹跻踊踌踪踬踯蹑蹒蹰蹿躏躜躯车轧轨轩轪轫转轭轮软轰轱轲轳轴轵轶轷轸轹轺轻轼载轾轿辀辁辂较辄辅辆辇辈辉辊辋辌辍辎辏辐辑辒输辔辕辖辗辘辙辚辞辩辫边辽达迁过迈运还这进远违连迟迩迳迹适选逊递逦逻遗遥邓邝邬邮邹邺邻郏郐郑郓郦郧郸酂酝酦酱酽酾酿采释鉴銮錾钅钆钇针钉钊钋钌钍钎钏钐钑钒钓钔钕钖钗钘钙钚钛钜钝钞钟钠钡钢钣钤钥钦钧钨钩钪钫钬钭钮钯钰钱钲钳钴钵钶钷钸钹钺钻钼钽钾钿铀铁铂铃铄铅铆铇铈铉铊铋铌铍铎铏铐铑铒铓铔铕铖铗铘铙铚铛铜铝铞铟铠铡铢铣铤铥铦铧铨铩铪铫铬铭铮铯铰铱铲铳铴铵银铷铸铹铺铻铼铽链铿销锁锂锃锄锅锆锇锈锉锊锋锌锍锎锏锐锑锒锓锔锕锖锗锘错锚锛锜锝锞锟锠锡锢锣锤锥锦锧锨锩锪锫锬锭键锯锰锱锲锳锴锵锶锷锸锹锺锻锼锽锾锿镀镁镂镃镄镅镆镇镈镉镊镋镌镍镎镏镐镑镒镓镔镕镖镗镘镙镚镛镜镝镞镟镠镡镢镣镤镥镦镧镨镩镪镫镬镭镮镯镰镱镲镳镴镵镶长门闩闪闫闬闭问闯闰闱闲闳间闵闶闷闸闹闺闻闼闽闾闿阀阁阂阃阄阅阆阇阈阉阊阋阌阍阎阏阐阑阒阓阔阕阖阗阘阙阚阛队阳阴阵阶际陆陇陈陉陕陧陨险随隐隶隽难雏雠雳雾霁霡霭靓静靥鞑鞒鞯韦韧韨韩韪韫韬韵页顶顷顸项顺须顼顽顾顿颀颁颂颃预颅领颇颈颉颊颋颌颍颎颏颐频颒颓颔颕颖颗题颙颚颛颜额颞颟颠颡颢颤颥颦颧风飏飐飑飒飓飔飕飖飗飘飙飚飞飨餍饣饤饥饦饧饨饩饪饫饬饭饮饯饰饱饲饳饴饵饶饷饸饹饺饻饼饽饾饿馀馁馂馃馄馅馆馇馈馉馊馋馌馍馎馏馐馑馒馓馔馕马驭驮驯驰驱驲驳驴驵驶驷驸驹驺驻驼驽驾驿骀骁骂骃骄骅骆骇骈骉骊骋验骍骎骏骐骑骒骓骔骕骖骗骘骙骚骛骜骝骞骟骠骡骢骣骤骥骦骧髅髋髌鬓魇魉鱼鱽鱾鱿鲀鲁鲂鲃鲄鲅鲆鲇鲈鲉鲊鲋鲌鲍鲎鲏鲐鲑鲒鲓鲔鲕鲖鲗鲘鲙鲚鲛鲜鲝鲞鲟鲠鲡鲢鲣鲤鲥鲦鲧鲨鲩鲪鲫鲬鲭鲮鲯鲰鲱鲲鲳鲴鲵鲶鲷鲸鲹鲺鲻鲼鲽鲾鲿鳀鳁鳂鳃鳄鳅鳆鳇鳈鳉鳊鳋鳌鳍鳎鳏鳐鳑鳒鳓鳔鳕鳖鳗鳘鳙鳚鳛鳜鳝鳞鳟鳠鳡鳢鳣鸟鸠鸡鸢鸣鸤鸥鸦鸧鸨鸩鸪鸫鸬鸭鸮鸯鸰鸱鸲鸳鸴鸵鸶鸷鸸鸹鸺鸻鸼鸽鸾鸿鹀鹁鹂鹃鹄鹅鹆鹇鹈鹉鹊鹋鹌鹍鹎鹏鹐鹑鹒鹓鹔鹕鹖鹗鹘鹙鹚鹛鹜鹝鹞鹟鹠鹡鹢鹣鹤鹥鹦鹧鹨鹩鹪鹫鹬鹭鹯鹰鹱鹲鹳鹴鹾麦麸黄黉黡黩黪黾鼋鼍鼗鼹齐齑齿龀龁龂龃龄龅龆龇龈龉龊龋龌龙龚龛龟", "儸劏劚噚喎㠏撝擓㩜殰殨瀇鸂燶煱獱瞜稏筴䊷紬縳絅䋙綐綵䋻繿繸薳螮襬訢譅讌貙䝼賰靦騧䯀䱽鳾鵁鴷鶄鶪鷈鷿萬與醜專業叢東絲丟兩嚴喪個豐臨為麗舉麼義烏樂喬習鄉書買亂爭於虧雲亙亞產畝親褻嚲億僅僕從侖倉儀們價眾優會傴傘偉傳俔傷倀倫傖偽佇體傭僉俠侶僥偵側僑儈儕儂俁儔儼倆儷倈儉債傾傯僂僨償儻儐儲儺兒兌兗黨蘭關興茲養獸囅內岡冊寫軍農馮衝決況凍淨淒涼減湊凜幾鳳鳧憑凱擊鑿芻劉則剛創刪別剗剄剎劊劌剴劑剮劍剝劇勸辦務勱動勵勁勞勢勳勩勻匭匱區醫華協單賣佔盧鹵臥衛卻廠廳歷厲壓厭厙龎廁釐廂厴廈廚廄廝縣叄參雙發變敘疊葉號嘆嘰後嚇呂嗎唚噸聽啓吳吶嘸囈嘔嚦唄員咼嗆嗚詠嚨嚀噝吒響啞噠嘵嗶噦嘩噲嚌噥喲嘜嗊嘮啢嗩喚嘖嗇囀嚙囉嘽嘯餵噴嘍嚳囁噯噓嚶囑嚕囂團園囪圍圇國圖圓聖壙場阪壞塊堅壇壢壩塢墳墜壟壠壚壘墾堊墊埡壋塏堖塒塤堝垵塹墮牆壯聲殼壺壼處備復夠頭誇夾奪奩奐奮獎奧妝婦媽嫵嫗媯姍奼婁婭嬈嬌孌娛媧嫻嫿嬰嬋嬸媼嬡嬪嬙嬤孫學孿寧寶實寵審憲宮寬賓寢對尋導壽將爾塵嘗堯尷屍盡層屓屜屆屬屢屨嶼歲豈嶇崗峴嶴嵐島嶺崬巋嶧峽嶢嶠崢巒嶗崍嶮嶄嶸嶔嶁巔鞏巰幣帥師幃帳簾幟帶幀幫幬幘幗冪乾並廣莊慶廬廡庫應廟龐廢廩開異棄弒張彌弳彎彈強歸當錄彥徬徹徵徑徠憶懺憂愾懷態慫憮慪悵愴憐總懟懌戀恆懇惡慟懨愷惻惱惲悅愨懸慳悞憫驚懼慘懲憊愜慚憚慣慍憤憒願懾懣懶懍戇戔戲戧戰戩戱戶撲執擴捫掃揚擾撫拋摶摳掄搶護報擔擬攏揀擁攔擰撥擇掛摯攣掗撾撻挾撓擋撟掙擠揮撏輓挩撈損撿換搗據擄摑擲撣摻摜攬搵撳攙擱摟攪攜攝攄擺搖擯攤攖撐攆擷擼攛擻攢敵斂數齋斕鬥斬斷無舊時曠暘曇暱晝曨顯晉曬曉曄暈暉暫曖術樸機殺雜權桿槓條來楊榪傑極構樅樞棗櫪梘棖槍楓梟櫃檸檉梔柵標棧櫛櫳棟櫨櫟欄樹棲樣欒椏橈楨檔榿橋樺檜槳樁夢檮棶槤檢梲櫺稜槨櫝槧欏橢樓欖榲櫬櫚櫸檟檻檳櫧橫檣櫻櫫櫥櫓櫞檁歡歟歐殲歿殤殘殞殮殫殯毆毀轂畢斃氈毿氌氣氫氬氳匯漢湯洶沈溝沒灃漚瀝淪滄溈滬洩濘淚澩瀧瀘濼瀉潑澤涇潔灑窪浹淺漿澆湞濁測澮濟瀏滻渾滸濃潯塗湧濤澇淶漣潿渦渙滌潤澗漲澀澱淵淥漬瀆漸澠漁瀋滲溫灣濕潰濺漵潷滾滯灧灄滿瀅濾濫灤濱灘澦灕灠瀠瀟瀲濰潛瀦瀾瀨瀕灝滅燈靈災燦煬爐燉煒熗點煉熾爍爛烴燭煙煩燒燁燴燙燼熱煥燜燾熅愛爺牘氂牽犧犢狀獷獁猶狽獮獰獨狹獅獪猙獄猻獫獵獼玀豬貓蝟獻獺璣瑒瑪瑋環現瑲璽琺瓏璫琿璉瑣瓊瑤璦瓔瓚甕甌電畫暢疇癤療瘧癘瘍癧瘲瘡瘋皰痾癰痙癢瘂癆瘓癇癉瘮瘞瘻癟癱癮癭癩癬癲皚皺皸盞鹽監蓋盜盤瞘眥矓著睜睞瞼睪瞶瞞矚矯磯礬礦碭碼磚硨硯碸礪礱礫礎硜碩硤磽磑確礆礙磧磣鹼礡禮禡禕禰禎禱禍稟祿禪離禿稈種積稱穢穠穭稅穌穩穡窮竊竅窵窯竄窩窺竇窶竪競篤筍筆筧箋籠籩築篳篩簹箏籌篔簽簡籙簀篋籜籮簞簫簣簍籃籬籪籟糴類秈糶糲粵糞糧糝餱緊縶糹糾紆紅紂纖紇約級紈纊紀紉緯紜紘純紕紗綱納紝縱綸紛紙紋紡紵紖紐紓線紺紲紱練組紳細織終縐絆紼絀紹繹經紿綁絨結絝繞絰絎繪給絢絳絡絕絞統綆綃絹繡綌綏縧繼綈績緒綾緓續綺緋綽緔緄繩維綿綬繃綢綯綹綣綜綻綰綠綴緇緙緗緘緬纜緹緲緝縕繢緦綞緞緶緱縋緩締縷編緡緣縉縛縟縝縫縗縞纏縭縊縑繽縹縵縲纓縮繆繅纈繚繕繒繮繾繰繯繳纘罌網羅罰罷羆羈羥羨翹耮耬聳恥聶聾職聹聯聵聰肅腸膚骯腎腫脹脅膽勝朧腖臚脛膠脈膾髒臍腦膿臠腳脫腡臉臘醃齶膩膃騰臏羶臢輿捨艤艦艙艫艱艷藝節羋薌蕪蘆蓯葦藶莧萇蒼苧蘇薴蘋範莖蘢蔦塋煢繭荊薦薘莢蕘蓽蕎薈薺蕩榮葷滎犖熒蕁藎蓀蔭蕒葒葤藥蒞萊蓮蒔萵薟獲蕕瑩鶯蒓蘿螢營縈蕭薩蔥蕆蕢蔣蔞藍薊蘺蕷鎣驀虆薔蘞藺藹薀蘄蘊藪蘚櫱虜慮虛蟲虯蟣蝨雖蝦蠆蝕蟻螞蠶蠔蜆蠱蠣蟶蠻蟄蛺蟯螄蠐蛻蝸蠟蠅蟈蟬蠍螻蠑螿蟎蠨釁銜補襯袞襖裊褘襪襲襏裝襠褌褳襝褲襇褸襤見觀覎規覓視覘覽覺覬覡覿覥覦覯覲覷觴觸觶誾譽謄訁計訂訃認譏訐訌討讓訕訖託訓議訊記訒講諱謳詎訝訥許訛論訩訟諷設訪訣證詁訶評詛識詗詐訴診詆謅詞詘詔詖譯詒誆誄試詿詩詰詼誠誅詵話誕詬詮詭詢詣諍該詳詫諢詡譸誡誣語誚誤誥誘誨誑說誦誒請諸諏諾讀諑誹課諉諛誰諗調諂諒諄誶談誼謀諶諜謊諫諧謔謁謂諤諭諼讒諮諳諺諦謎諞諝謨讜謖謝謠謗謚謙謐謹謾謫謭謬譚譖譙讕譜譎讞譴譫讖豶貝貞負貟貢財責賢敗賬貨質販貪貧貶購貯貫貳賤賁貰貼貴貺貸貿費賀貽賊贄賈賄貲賃賂贓資賅贐賕賑賚賒賦賭賫贖賞賜贔賙賡賠賧賴賵贅賻賺賽賾贋贊贇贈贍贏贛赬趙趕趨趲躉躍蹌躒踐躂蹺蹕躚躋踴躊蹤躓躑躡蹣躕躥躪躦軀車軋軌軒軑軔轉軛輪軟轟軲軻轤軸軹軼軤軫轢軺輕軾載輊轎輈輇輅較輒輔輛輦輩輝輥輞輬輟輜輳輻輯轀輸轡轅轄輾轆轍轔辭辯辮邊遼達遷過邁運還這進遠違連遲邇逕跡適選遜遞邐邏遺遙鄧鄺鄔郵鄒鄴鄰郟鄶鄭鄆酈鄖鄲酇醖醱醬釅釃釀採釋鑒鑾鏨釒釓釔針釘釗釙釕釷釺釧釤鈒釩釣鍆釹鍚釵鈃鈣鈈鈦鉅鈍鈔鐘鈉鋇鋼鈑鈐鑰欽鈞鎢鈎鈧鈁鈥鈄鈕鈀鈺錢鉦鉗鈷鉢鈳鉕鈽鈸鉞鑽鉬鉭鉀鈿鈾鐵鉑鈴鑠鉛鉚鉋鈰鉉鉈鉍鈮鈹鐸鉶銬銠鉺鋩錏銪鋮鋏鋣鐃銍鐺銅鋁銱銦鎧鍘銖銑鋌銩銛鏵銓鎩鉿銚鉻銘錚銫鉸銥鏟銃鐋銨銀銣鑄鐒鋪鋙錸鋱鏈鏗銷鎖鋰鋥鋤鍋鋯鋨鏽銼鋝鋒鋅鋶鐦鐧銳銻鋃鋟鋦錒錆鍺鍩錯錨錛錡鍀錁錕錩錫錮鑼錘錐錦鑕鍁錈鍃錇錟錠鍵鋸錳錙鍥鍈鍇鏘鍶鍔鍤鍬鍾鍛鎪鍠鍰鎄鍍鎂鏤鎡鐨鎇鏌鎮鎛鎘鑷鎲鐫鎳鎿鎦鎬鎊鎰鎵鑌鎔鏢鏜鏝鏍鏰鏞鏡鏑鏃鏇鏐鐔鐝鐐鏷鑥鐓鑭鐠鑹鏹鐙鑊鐳鐶鐲鐮鐿鑔鑣鑞鑱鑲長門閂閃閆閈閉問闖閏闈閒閎間閔閌悶閘鬧閨聞闥閩閭闓閥閣閡閫鬮閱閬闍閾閹閶鬩閿閽閻閼闡闌闃闠闊闋闔闐闒闕闞闤隊陽陰陣階際陸隴陳陘陝隉隕險隨隱隸雋難雛讎靂霧霽霢靄靚靜靨韃鞽韉韋韌韍韓韙韞韜韻頁頂頃頇項順須頊頑顧頓頎頒頌頏預顱領頗頸頡頰頲頜潁熲頦頤頻頮頹頷頴穎顆題顒顎顓顏額顳顢顛顙顥顫顬顰顴風颺颭颮颯颶颸颼颻飀飄飆飈飛饗饜飠飣飢飥餳飩餼飪飫飭飯飲餞飾飽飼飿飴餌饒餉餄餎餃餏餅餑餖餓餘餒餕餜餛餡館餷饋餶餿饞饁饃餺餾饈饉饅饊饌饢馬馭馱馴馳驅馹駁驢駔駛駟駙駒騶駐駝駑駕驛駘驍罵駰驕驊駱駭駢驫驪騁驗騂駸駿騏騎騍騅騌驌驂騙騭騤騷騖驁騮騫騸驃騾驄驏驟驥驦驤髏髖髕鬢魘魎魚魛魢魷魨魯魴䰾魺鮁鮃鮎鱸鮋鮓鮒鮊鮑鱟鮍鮐鮭鮚鮳鮪鮞鮦鰂鮜鱠鱭鮫鮮鮺鮝鱘鯁鱺鰱鰹鯉鰣鰷鯀鯊鯇鮶鯽鯒鯖鯪鯕鯫鯡鯤鯧鯝鯢鯰鯛鯨鰺鯴鯔鱝鰈鰏鱨鯷鰮鰃鰓鰐鰍鰒鰉鰁鱂鯿鰠鰲鰭鰨鰥鰩鰟鰜鰳鰾鱈鱉鰻鰵鱅䲁鰼鱖鱔鱗鱒鱯鱤鱧鱣鳥鳩雞鳶鳴鳲鷗鴉鶬鴇鴆鴣鶇鸕鴨鴞鴦鴒鴟鴝鴛鷽鴕鷥鷙鴯鴰鵂鴴鵃鴿鸞鴻鵐鵓鸝鵑鵠鵝鵒鷳鵜鵡鵲鶓鵪鵾鵯鵬鵮鶉鶊鵷鷫鶘鶡鶚鶻鶖鷀鶥鶩鷊鷂鶲鶹鶺鷁鶼鶴鷖鸚鷓鷚鷯鷦鷲鷸鷺鸇鷹鸌鸏鸛鸘鹺麥麩黃黌黶黷黲黽黿鼉鞀鼴齊齏齒齔齕齗齟齡齙齠齜齦齬齪齲齷龍龔龕龜");
// The "brain": turns what Mom said (Cantonese text) into one action.
// Pure logic, no iPhone code, so it can be tested anywhere: node tests/run.js
//
// think(text, ctx) -> { say, en, action, pending, buttons }
//   say      what the app says aloud (Cantonese)
//   en       the same thing in English, for the family test screen
//   action   what the iPhone should do (see Actions.swift), or null
//   pending  a question waiting for an answer; passed back in on the next call
//   buttons  big on-screen answers: [{ label, text }]
//
// ctx: { now (ms), pending, alarms, tasks, howtos, home }

var DIGITS = { '零': 0, '〇': 0, '一': 1, '二': 2, '兩': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
var WEEK_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var N = '(?:\\d+|[零〇一二兩三四五六七八九十廿]+)';

function num(s) {
  if (s == null || s === '') return null;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  s = s.replace(/^廿/, '二十');
  var m = s.match(/^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/);
  if (m) return (m[1] ? DIGITS[m[1]] : 1) * 10 + (m[2] ? DIGITS[m[2]] : 0);
  m = s.match(/^[零〇]?([零〇一二兩三四五六七八九])$/);
  return m ? DIGITS[m[1]] : null;
}

function zh(n) {
  if (n < 10) return '零一二三四五六七八九'[n];
  var t = Math.floor(n / 10), o = n % 10;
  return (t > 1 ? '零一二三四五六七八九'[t] : '') + '十' + (o ? '零一二三四五六七八九'[o] : '');
}

// Tidy up the different ways speech recognition writes the same thing.
function clean(text) {
  return String(text || '')
    .replace(/[\uFF0C\u3002\uFF1F\uFF01\u3001\uFF1B]/g, ' ').replace(/\uFF1A/g, ':')
    .replace(/[,。!?、,!?;;]/g, ' ')
    .replace(/:/g, ':')
    // "um" sounds, unless that's all she said (嗯 alone means yes)
    .replace(/(?:嗯|呃|即係)+(?=.{2})/g, '')
    // "七點,唔係,八點": keep only the corrected time
    .replace(/(?:[\d零〇一二兩三四五六七八九十]+點(?:鐘|半|正|[一二三四五六七八九十]+分?)?|\d{1,2}:\d{2}) *(?:唔係|唔啱|錯咗?)(?:呀|啊|喇)? *(?:係|應該係)?(?=(?:朝早|下晝|夜晚|晏晝|中午)?(?:[\d一二兩三四五六七八九十]+點|\d{1,2}:))/g, '')
    .replace(/^(唔?)系/, '$1係')
    .replace(/點鍾/g, '點鐘').replace(/鬧鍾/g, '鬧鐘').replace(/分鍾/g, '分鐘').replace(/個鍾/g, '個鐘')
    .replace(/[較校教]鬧鐘/g, '較鬧鐘')
    .replace(/的(?!士)/g, '嘅').replace(/什麼|甚麼|乜嘢|咩嘢|乜野/g, '咩')
    .replace(/怎麼樣|怎麼|怎樣|點樣/g, '點樣')
    .replace(/明天/g, '聽日').replace(/後天/g, '後日').replace(/今天/g, '今日')
    .replace(/現在|宜家|依家|而家/g, '而家')
    .replace(/(\d)\s+(?=[點:個分])/g, '$1')
    .replace(/\s+/g, ' ').trim()
    .replace(/^(?:喂 ?)?都都(?:呀|啊)? ?(?=.)/, '');          // "都都,聽朝七點…": calling him by name
}

// Speech arrives in traditional characters, but saved lists and how-tos may be simplified.
// Compare both in simplified. The iPhone supplies toSimplified (see Brain.swift).
function fold(x) { return typeof toSimplified === 'function' ? toSimplified(String(x)) : String(x); }
function has(text, part) { return fold(text).indexOf(fold(part)) >= 0; }

// ---------- Mandarin ----------
// She may mix the two, even in one sentence, so Mandarin wording is always accepted: it is turned
// into the Cantonese the rules below expect. The family setting only decides how DouDou answers.

var FROM_MANDARIN = [
  [/^(?:對|對的|對了|對啊|對呀|是|是的|是啊|沒錯|沒問題|行|好的|好啊)$/, '啱'],
  [/^(?:不對|不是|不行|不好|錯了|不要)$/, '唔啱'], [/^(?:算了|不用了|不要了|沒事)$/, '算啦'],
  [/明天早上|明天早晨|明早/g, '聽朝'], [/明天晚上|明晚/g, '聽晚'], [/今早/g, '今朝'], [/大後天/g, '大後日'],
  [/(?:設置|設定|設|定|上)(?:一)?個?鬧鐘/g, '較鬧鐘'], [/[周週](?=[一二三四五六日天])/g, '星期'],
  [/不是|不對/g, '唔係'], [/^唔係[ ,]*是/, '唔係 係'], [/^是(?=.*[點:])/, '係'],
  [/找(?=一下|附近|最近|加油|個|間|家)/g, '搵'], [/^(?:幫我)?(?:上網)?找/, '上網搵'], [/需要什麼材料|要什麼材料/g, '要咩材料'], [/哪裡|哪裏|哪里|哪兒|哪/g, '邊度'], [/在(?=邊度)/g, '喺'], [/怎麼走/g, '點樣去'],
  [/記一下|記下來|記下|寫下來|寫下|記住/g, '記低'], [/吃了/g, '食咗'], [/(買|做|交|洗|寄|打)了/g, '$1咗'],
  [/弄好了?|做好了?|搞定了?|完成了/g, '搞掂'], [/刪掉/g, '刪除'], [/關掉/g, '熄'], [/不要|不用/g, '唔要'],
  [/有沒有/g, '有冇'], [/沒有/g, '冇'], [/幾點了/g, '幾點'], [/再來(?:一次|一遍)?/g, '再嚟一次'], [/剛才|剛剛/g, '頭先'], [/(頭先|上次)(?:的)?那個/g, '$1嗰個'], [/再說一遍|再說一次|再說/g, '再講'],
  [/你(?:會|能)做什麼/g, '你識做咩'], [/吸塵器/g, '吸塵機']
];
// English words she drops into Chinese: "搭 bus 去 Flushing", "cancel 個 alarm". A word that is part of
// a longer English name ("Port Authority Bus Terminal") is left alone.
var FROM_ENGLISH = [
  ['alarm change', '鬧鐘改'], ['bus stop', '巴士站'], ['bus', '巴士'], ['subway|train|metro', '地鐵'], ['drive|driving', '揸車'], ['walk', '行路'],
  ['gas station|gas', '油站'], ['shopping list|to[ -]?do list|to[ -]?do|check ?list|list', '清單'],
  ['cancel|delete', '取消'], ['change', '改'], ['remind|reminder', '提'], ['note', '記'], ['alarm', '鬧鐘'],
  ['search', '搵'], ['open', '開'], ['(?:i (?:want to|wanna|need to) |how (?:do|can) i |can you |please )?(?:(?:take|bring) me home|go(?:ing)? home|get home)', '返屋企'], ['call (?:an? )?(?:taxi|cab|uber)', '叫的士'], ['taxi|cab', '的士'], ['home', '屋企'], ['next', '下一步'], ['repeat|again', '再講'], ['help', '你識做咩']
].map(function (p) { return [new RegExp('(^|[^A-Za-z ]|[^A-Za-z] ) ?(?:' + p[0] + ')(?: ?(?=[^A-Za-z ])|(?= ?$))', 'gi'), p[1]]; });
function fromEnglish(text) {
  // Twice, because neighbouring words share the space between them.
  for (var i = 0; i < 2; i++) text = FROM_ENGLISH.reduce(function (s, p) { return s.replace(p[0], function (all, before) { return before.trim() + p[1]; }); }, text);
  return text.replace(/提(?=聽|明|今|後|下)/g, '提我').replace(/記低低/g, '記低').replace(/記(?=買|要|交|打)/g, '記低');
}

function fromMandarin(text) {
  return FROM_MANDARIN.reduce(function (s, p) { return s.replace(p[0], p[1]); }, String(text || '').replace(/[\uFF0C\u3002\uFF1F\uFF01]/g, ' ').trim());
}

// Longest first. Written with ordinary commas; spoken() puts in the Chinese ones.
var TO_MANDARIN = [
  ['講藥名,同幾點食。或者打字都得。', '說藥名,和幾點吃。也可以打字。'], ['我聽唔清楚。講藥名,同幾點食。', '我沒聽清楚。說藥名,和幾點吃。'], ['啱就撳保存。', '對就按保存。'], ['未有藥名', '還沒有藥名'],
  ['呢度係過去七日嘅食藥記錄。', '這是過去七天的吃藥記錄。'], ['呢度係你嘅藥。', '這是你的藥。'], ['今日冇要食嘅藥。', '今天沒有要吃的藥。'], ['唔肯定就問下屋企人先,唔好食多咗。', '不確定就先問家人,不要多吃。'],
  ['食咗喇', '吃了'], ['跳過咗', '跳過了'], ['仲未記錄', '還沒有記錄'], ['睇鬧鐘', '看鬧鐘'], ['飯後食', '飯後吃'], ['空腹食', '空腹吃'], ['飲多啲水', '多喝水'], ['唔好飲酒', '不要喝酒'], ['唔好食西柚', '不要吃西柚'],
  ['想刪除邊一樣呢?', '想刪掉哪一樣呢?'], ['刪除咗喇。', '刪掉了。'], ['刪除「', '刪掉「'], ['睇清單', '看清單'],
  ['等等,我睇下嗰度幾點。', '等一下,我看看那裡幾點。'],
  ['等等,我睇下天氣。', '等一下,我看看天氣。'], ['等等,我睇下架 bus。', '等一下,我看看 bus。'], ['等等,我睇下附近嘅 bus。', '等一下,我看看附近的 bus。'], ['我淨係睇到未來七日嘅天氣。', '我只能看到未來七天的天氣。'], ['你想搭 bus 去邊度呢?', '你想坐 bus 去哪裡呢?'],
  [' 幾時到。揀返你個站。', ' 什麼時候到。請選你的站。'], ['好,幫你睇 ', '好,幫你看 '], ['好,幫你搵附近嘅 bus 站。撳個站就見到幾時到。', '好,幫你找附近的 bus 站。按一下車站,就看到什麼時候到。'],
  ['你想喺 YouTube 睇咩呢?', '你想在 YouTube 看什麼呢?'], ['好,喺 YouTube 搵', '好,在 YouTube 找'], ['而家未有食藥提醒。', '現在還沒有吃藥提醒。'], ['每日幾點提你食藥呢?', '每天幾點提醒你吃藥呢?'],
  ['你嘅食藥時間:', '你的吃藥時間:'], ['加一個', '加一個'], ['記低一樣', '記下一件事'],
  ['你可以話:聽朝七點叫我起身。或者:記低買牛奶。或者:搭 bus 去唐人街。或者:點樣用吸塵機。', '你可以說:明天早上七點叫我起床。或者:記下買牛奶。或者:坐 bus 去唐人街。或者:怎麼用吸塵器。'],
  ['你可以話:聽朝七點叫我起身。', '你可以說:明天早上七點叫我起床。'],
  ['我未知道你屋企地址。叫屋企人喺設定度加返。', '我還不知道你家的地址。請家人在設定裡加上。'],
  ['冇改到任何嘢。你可以撳個掣再講過。', '什麼都沒有改。你可以按一下按鈕再說一次。'],
  ['我聽唔到,再撳個掣講多次。', '我沒聽到,請再按一下按鈕說一次。'], ['我聽唔清楚。', '我沒聽清楚。'],
  ['唔好意思,我唔明。', '不好意思,我沒聽懂。'], ['即刻打九一一', '馬上打九一一'],
  ['係朝早定係夜晚呢?', '是早上還是晚上呢?'], ['嗰個時間已經過咗喇。你想改幾點呢?', '那個時間已經過了。你想改成幾點呢?'],
  ['你而家冇較到鬧鐘。', '你現在沒有設鬧鐘。'], ['搵唔到嗰個鬧鐘。', '找不到那個鬧鐘。'], ['係邊一個呢?', '是哪一個呢?'],
  ['取消咗喇。', '已經取消了。'], ['你想改做幾點呢?', '你想改成幾點呢?'], [',改做', ',改成'], ['改好喇,', '改好了,'],
  ['較鬧鐘,', '設鬧鐘,'], ['較好喇,', '設好了,'], ['呢個鬧鐘已經有喇,', '這個鬧鐘已經有了,'], ['你想我記低啲咩呢?', '你想我記下什麼呢?'], ['記低咗喇:', '記下了:'],
  ['清單上面冇嘢要做。', '清單上沒有要做的事。'], ['樣嘢要做:', '件事要做:'], [';仲有其他。', ';還有其他的。'],
  ['係邊一樣呢?', '是哪一件呢?'], ['好嘢,「', '太好了,「'], ['」剔咗喇。', '」完成了。'],
  ['你想搭 bus、subway,定係揸車呢?', '你想坐 bus、subway,還是開車呢?'], ['搭 bus', '坐 bus'], ['幫你搵點樣', '幫你找怎麼'], ['你想去邊度呢?', '你想去哪裡呢?'], ['睇清楚價錢先好撳。', '看清楚價錢再按。'], ['唔使驚。', '別怕。'], ['唔使開。講條數俾我聽就得,例如八十四加二十。', '不用打開。告訴我怎麼算就行,例如八十四加二十。'], ['貼士係', '小費是'], ['打完折係', '打折後是'], ['慳咗', '省了'], [' 嘅 ', ' 的 '], ['% 係', '% 是'], ['唔可以除以零。', '不能除以零。'], ['小心,可能係呃人!唔好過錢,唔好講密碼。收線先,再問屋企人。', '小心,可能是騙人的!不要轉錢,不要說密碼。先掛電話,再問家人。'],
  ['幫你上 Google 搵', '幫你上 Google 找'], ['上 Google 搵', '上 Google 找'], ['我識教你呢啲:', '我可以教你這些:'], ['你想學邊樣呢?', '你想學哪一樣呢?'], ['暫時未有教學。叫屋企人加返。', '暫時還沒有教學。請家人加上。'], ['或者 subway', '或者 subway'], ['你想搵啲咩呢?', '你想找什麼呢?'], ['幫你搵附近嘅', '幫你找附近的'], ['我喺 YouTube 搵片教你', '我在 YouTube 找視頻教你'],
  ['做完就得喇。', '做完就好了。'], ['做完喇,叻呀!', '做完了,真棒!'], ['叻呀!', '真棒!'], ['好,算喇。', '好,算了。'],
  ['啱唔啱?', '對不對?'], ['唔啱', '不對'], ['啱', '對'], ['搞掂', '做完了'], ['再講', '再說一次'],
  ['暫時未有嘢可以再嚟。', '暫時還沒有可以再來一次的。'], ['你想再嚟邊一個呢?', '你想再來哪一個呢?'], ['再開多次。', '再打開一次。'],
  ['返屋企', '回家'], ['食藥', '吃藥'], ['覆診', '複診'], ['睇醫生', '看醫生'], ['睇牙', '看牙'], ['買餸', '買菜'],
  ['今日係', '今天是'], [',而家', ',現在'], ['搭車', '坐車'], ['揸車', '開車'], ['行路', '走路'], ['去屋企', '回家'], ['屋企', '家'],
  ['聽日', '明天'], ['後日', '後天'], ['今日', '今天'], ['每日', '每天'], ['逢星期', '每個星期'], ['朝早', '早上'], ['下晝', '下午'],
  ['夜晚', '晚上'], ['點正', '點整'], [',同埋', ',還有'], ['個鐘之後', '個小時之後'], ['起身', '起床']
];
function punctuate(x) { return x.replace(/([\u4e00-\u9fff])([A-Za-z])/g, '$1 $2').replace(/([A-Za-z])([\u4e00-\u9fff])/g, '$1 $2').replace(/,/g, '\uFF0C').replace(/:/g, '\uFF1A').replace(/\?/g, '\uFF1F').replace(/!/g, '\uFF01').replace(/;/g, '\uFF1B'); }
function toMandarin(x) { return TO_MANDARIN.reduce(function (s, p) { return s.split(punctuate(p[0])).join(punctuate(p[1])); }, x); }

// American wording is the default; British swaps the day and month and a few words.
function british(x) {
  return x.replace(/\b(\d{1,2})\/(\d{1,2})\b/g, '$2/$1').replace(/(\d) AM\b/g, '$1 am').replace(/(\d) PM\b/g, '$1 pm')
    .replace(/\btransit\b/g, 'public transport').replace(/\bTransit\b/g, 'Public transport')
    .replace(/Checked off/g, 'Ticked off').replace(/buy groceries/g, 'do the food shopping');
}

// ---------- time ----------

var PERIODS = [
  ['凌晨|半夜', 'night'], ['朝頭早|朝早|早上|上晝|上午|今朝|聽朝|後朝|清晨|每朝|朝朝', 'am'],
  ['正午|中午|晏晝', 'noon'], ['下晝|下午', 'pm'], ['傍晚|今晚|聽晚|夜晚|晚上|晚黑|每晚|晚晚|夜晚黑', 'eve']
];

function findPeriod(s) {
  var best = null;
  PERIODS.forEach(function (p) {
    var re = new RegExp(p[0], 'g'), m;
    while ((m = re.exec(s))) if (!best || m.index >= best.i) best = { i: m.index, kind: p[1] };
  });
  return best ? best.kind : null;
}

function applyPeriod(h, kind) {
  if (h > 12 || h === 0) return h;
  if (kind === 'am') return h === 12 ? 12 : h;
  if (kind === 'night') return h === 12 ? 0 : h;
  if (kind === 'noon') return h === 12 || h === 11 ? h : (h < 6 ? h + 12 : h);
  if (kind === 'pm') return h === 12 ? 12 : h + 12;
  if (kind === 'eve') return h === 12 ? 0 : (h <= 4 ? h : h + 12);
  return h;
}

// Every clock time in the sentence: { hour, minute, kind, start, end }.
// Cantonese shorthand: 七點三 = 7:15 and 三點九 = 3:45 (each clock number is five minutes).
function findTimes(s) {
  var out = [], m;
  var re = new RegExp(
    '(\\d{1,2}):(\\d{2})\\s*([ap]\\.?m\\.?)?' +
    '|(\\d{1,2})\\.(\\d)(?!\\d)' +
    '|(' + N + ')點(?:踏)?(?:(半)|(正|鐘)|搭?(' + N + ')個字|搭(' + N + ')|(三)刻|(一)刻|(' + N + ')分|(' + N + '))?鐘?' +
    '|(\\d{1,2})\\s*([ap]\\.?m\\.?)', 'gi');
  while ((m = re.exec(s))) {
    var h, min = 0, kind = null;
    if (m[1]) { h = +m[1]; min = +m[2]; kind = m[3] ? (/^a/i.test(m[3]) ? 'AM' : 'PM') : null; }
    else if (m[4]) { h = +m[4]; min = +m[5] * 5; }
    else if (m[15]) { h = +m[15]; kind = /^a/i.test(m[16]) ? 'AM' : 'PM'; }
    else {
      h = num(m[6]);
      if (h == null) { var tail = m[6].slice(-1); h = num(tail); }   // e.g. 星期一七點
      if (m[7]) min = 30;
      else if (m[9]) min = num(m[9]) * 5;
      else if (m[10]) min = num(m[10]) * 5;
      else if (m[11]) min = 45;
      else if (m[12]) min = 15;
      else if (m[13]) min = num(m[13]);
      else if (m[14]) { var v = num(m[14]); min = v == null ? 0 : (v <= 11 && !/^[0零〇]/.test(m[14]) ? v * 5 : v); }
    }
    if (h == null || h > 24 || min == null || min > 59) continue;
    var from = out.length ? out[out.length - 1].end : 0;
    var before = s.slice(from, m.index);
    if (kind === 'AM') { h = h % 12; kind = 'set'; }
    else if (kind === 'PM') { h = h % 12 + 12; kind = 'set'; }
    else {
      kind = findPeriod(before) || (out.length && !/改/.test(before) ? null : kind);
      if (h === 24) { h = 0; kind = 'set'; }
      else if (h > 12 || h === 0) kind = 'set';
      else if (kind) { h = applyPeriod(h, kind); }
    }
    out.push({ hour: h, minute: min, kind: kind, start: m.index, end: m.index + m[0].length, nextDay: kind === 'eve' && h <= 4 });
  }
  return out;
}

// "十分鐘後", "半個鐘後", "個半鐘之後", "三個字後" -> minutes from now
function findDelay(s) {
  var after = '(?:之後|以後|後|過後)', m;
  var pre = /(?:過|計時|倒數|倒計時|timer|等)/i.test(s);
  function hit(re) { m = s.match(new RegExp(re + '(' + after + ')?')); return m && (m[m.length - 1] || pre); }
  if (hit('(' + N + ')個半(?:鐘頭|鐘|小時)')) return { min: num(m[1]) * 60 + 30, m: m[0] };
  if (hit('個半(?:鐘頭|鐘|小時)')) return { min: 90, m: m[0] };
  if (hit('半個?(?:鐘頭|鐘|小時)')) return { min: 30, m: m[0] };
  if (hit('(' + N + ')個?(?:鐘頭|鐘|小時)(?:零?(' + N + ')分鐘?)?')) return { min: num(m[1]) * 60 + (m[2] ? num(m[2]) : 0), m: m[0] };
  if (hit('(' + N + ')個字')) return { min: num(m[1]) * 5, m: m[0] };
  if (hit('(' + N + ')分鐘?')) return { min: num(m[1]), m: m[0] };
  return null;
}

// Which day(s): { offset } or { weekdays: [0-6] } or { weekday, next } or {}
function findDay(s) {
  if (/每日|日日|每天|天天|每朝|每晚|朝朝|晚晚/.test(s)) return { weekdays: [0, 1, 2, 3, 4, 5, 6] };
  if (/平日|返工日/.test(s)) return { weekdays: [1, 2, 3, 4, 5] };
  var m = s.match(/(?:逢|每個?|逢每個?)(?:星期|禮拜|周|週)([一二三四五六日天至到同、 ]+?)(?=$|[^一二三四五六日天至到同、 ])/);
  if (m) {
    var part = m[1].replace(/天/g, '日').replace(/(?:星期|禮拜)/g, '');
    var after = s.slice(m.index + m[0].length);
    if (/^[點]/.test(after)) part = part.slice(0, -1);      // 逢星期一七點: 七 is not matched, 三點 would be
    var range = part.match(/([一二三四五六日])[至到]([一二三四五六日])/), days = [];
    if (range) {
      var a = WEEK.indexOf(range[1]), b = WEEK.indexOf(range[2]);
      for (var i = a; ; i = (i + 1) % 7) { days.push(i); if (i === b) break; }
    } else part.split('').forEach(function (c) { var d = WEEK.indexOf(c); if (d >= 0 && days.indexOf(d) < 0) days.push(d); });
    if (days.length) return { weekdays: days.sort() };
  }
  if (/大後日/.test(s)) return { offset: 3 };
  if (/後日|後朝|後晚/.test(s)) return { offset: 2 };
  if (/聽日|聽朝|聽晚|第二日/.test(s)) return { offset: 1 };
  if (/今日|今朝|今晚|今個?夜/.test(s)) return { offset: 0 };
  m = s.match(/(下個?)?(?:星期|禮拜|週|周)([一二三四五六日天])/);
  if (m) return { weekday: WEEK.indexOf(m[2] === '天' ? '日' : m[2]), next: !!m[1] };
  m = s.match(new RegExp('(' + N + ')月(' + N + ')[號日]'));
  if (m) return { month: num(m[1]), date: num(m[2]) };
  m = s.match(new RegExp('(' + N + ')號'));
  if (m) return { date: num(m[1]) };
  return {};
}

function resolveDay(day, now) {
  var d = new Date(now); d.setHours(0, 0, 0, 0);
  if (day.offset != null) d.setDate(d.getDate() + day.offset);
  else if (day.weekday != null) {
    var add = (day.weekday - d.getDay() + 7) % 7;
    if (day.next) {                                    // "next" = the week starting next Monday
      var toMonday = (8 - d.getDay()) % 7 || 7;
      add = toMonday + (day.weekday + 6) % 7;
    }
    d.setDate(d.getDate() + add);
  } else if (day.date != null) {
    var today = d.getTime();
    if (day.month != null) { d.setMonth(day.month - 1, day.date); if (d.getTime() < today) d.setFullYear(d.getFullYear() + 1); }
    else { d.setDate(day.date); if (d.getTime() < today) d = new Date(d.getFullYear(), d.getMonth() + 1, day.date); }
  } else return null;
  return d;
}

// ---------- speaking times back ----------

function sayTime(h, m) {
  var p = h < 5 ? '凌晨' : h < 12 ? '朝早' : h < 13 ? '中午' : h < 18 ? '下晝' : '夜晚';
  var h12 = h % 12 || 12;
  return p + (h12 === 2 ? '兩' : zh(h12)) + '點' + (m === 0 ? '正' : m === 30 ? '半' : (m < 10 ? '零' : '') + zh(m) + '分');
}
function enTime(h, m) { return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + (h < 12 ? ' AM' : ' PM'); }

function sayDate(d, now) {
  var a = new Date(now); a.setHours(0, 0, 0, 0);
  var b = new Date(d); b.setHours(0, 0, 0, 0);
  var diff = Math.round((b - a) / 864e5);
  if (diff === 0) return ['今日', 'today'];
  if (diff === 1) return ['聽日', 'tomorrow'];
  if (diff === 2) return ['後日', 'in two days'];
  return [zh(b.getMonth() + 1) + '月' + zh(b.getDate()) + '號星期' + WEEK[b.getDay()],
    WEEK_EN[b.getDay()] + ' ' + (b.getMonth() + 1) + '/' + b.getDate()];
}
function sayDays(w) {
  if (w.length === 7) return ['每日', 'every day'];
  if (w.join() === '1,2,3,4,5') return ['平日星期一至五', 'weekdays'];
  return ['逢星期' + w.map(function (i) { return WEEK[i]; }).join('、'), 'every ' + w.map(function (i) { return WEEK_EN[i]; }).join(', ')];
}
function describe(a, now) {
  var h = a.hour, m = a.minute, when;
  if (a.weekdays && a.weekdays.length) when = sayDays(a.weekdays);
  else { var d = new Date(a.at); when = sayDate(d, now); h = d.getHours(); m = d.getMinutes(); }
  return [when[0] + sayTime(h, m) + (a.label ? ',' + a.label : ''), when[1] + ' ' + enTime(h, m) + (a.label ? ' (' + a.label + ')' : '')];
}

// ---------- replies ----------

function reply(say, en, extra) {
  say = punctuate(say);
  var r = { say: say, en: en, action: null, pending: null, buttons: [] };
  for (var k in extra || {}) r[k] = extra[k];
  return r;
}
var YES_NO = [{ label: '✓ 啱', text: '啱' }, { label: '✗ 唔啱', text: '唔啱' }];

var ALARM_SET = [{ label: '⏰ 睇鬧鐘', text: '我有咩鬧鐘' }, { label: '打開 Clock app', text: '打開 Clock app' }];
function confirm(say, en, action, done, doneEn) {
  return reply(say + ',啱唔啱?', en + ' Is that right?', {
    pending: { kind: 'confirm', action: action, done: done, doneEn: doneEn }, buttons: YES_NO
  });
}

// ---------- alarms ----------

function buildAlarms(s, now, label, forced) {
  var delay = findDelay(s);
  if (delay) {
    if (!(delay.min > 0 && delay.min <= 1440)) return { alarms: [] };
    return { alarms: [{ at: now + delay.min * 60000, label: label }], delay: delay.min };
  }
  var times = findTimes(s), day = findDay(s);
  if (!times.length) return { alarms: [] };
  var wake = /起身|起床|叫醒|瞓醒/.test(s), ask = false, alarms = [];
  times.forEach(function (t) {
    var h = t.hour, kind = t.kind || (forced ? 'forced' : null);
    if (!t.kind && forced) h = applyPeriod(h, forced);
    if (!kind && wake) { kind = 'am'; h = applyPeriod(h, 'am'); }
    if (day.weekdays) {
      if (!kind && h <= 12) ask = true;
      var w = day.weekdays;
      if (t.nextDay) w = w.map(function (x) { return (x + 1) % 7; }).sort();
      alarms.push({ hour: h, minute: t.minute, weekdays: w, label: label });
      return;
    }
    var d = resolveDay(day, now);
    if (d) {
      if (t.nextDay) d.setDate(d.getDate() + 1);
      var at = new Date(d); at.setHours(h, t.minute, 0, 0);
      if (!kind) {
        // Today: pick whichever of am/pm is still ahead. Other days: ask.
        var pm = new Date(d); pm.setHours(h % 12 + 12, t.minute, 0, 0);
        if (d.toDateString() === new Date(now).toDateString() && at.getTime() <= now) at = pm; else ask = true;
      }
      if (at.getTime() <= now && day.weekday != null) at.setDate(at.getDate() + 7);
      alarms.push({ at: at.getTime(), label: label, past: at.getTime() <= now });
    } else {
      var c = new Date(now); c.setHours(h, t.minute, 0, 0);
      var step = kind ? 24 : 12;
      if (!kind && h === 12) c.setHours(0, t.minute, 0, 0);
      while (c.getTime() <= now) c = step === 24 ? new Date(c.getFullYear(), c.getMonth(), c.getDate() + 1, h, t.minute) : new Date(c.getTime() + 12 * 36e5);
      alarms.push({ at: c.getTime(), label: label });
    }
  });
  return { alarms: alarms, ask: ask };
}

// What the alarm is for: the words left once time and command words are gone.
function alarmLabel(s) {
  if (/起身|起床|叫醒/.test(s)) return '起身';
  var m = s.match(/(?:提醒我|提我|提醒|記得|叫我|通知我)(.*)$/);
  var r = m ? m[1] : (s.match(/計時.*?(?:分鐘?|鐘頭|鐘|小時)(.*)$/) || [])[1] || '';
  return stripTime(r).replace(/^(?:要|去|記得|話)(?=.{2})/, '').replace(/(?:呀|啊|啦|喇|吖|嘅|唔該|鬧鐘)+$/g, '').trim();
}
function stripTime(r) {
  var d = findDelay(r); if (d) r = r.replace(d.m, '');
  findTimes(r).reverse().forEach(function (t) { r = r.slice(0, t.start) + r.slice(t.end); });
  return r
    .replace(/(?:逢|每個?)(?:星期|禮拜)[一二三四五六日天至到、]+/g, '')
    .replace(/下?個?(?:星期|禮拜)[一二三四五六日天]/g, '')
    .replace(new RegExp(N + '月' + N + '[號日]|' + N + '號', 'g'), '')
    .replace(/大後日|後日|聽日|今日|聽朝|今朝|今晚|聽晚|每日|日日|每朝|每晚|平日|朝頭早|朝早|早上|上晝|上午|下晝|下午|晏晝|中午|夜晚|晚上|傍晚|凌晨|半夜/g, '')
    .replace(/^[同和,\s]+|[\s]+$/g, '').replace(/\s+/g, ' ').trim();
}

// Same time and same reason as one she has: don't save it twice.
function alreadySet(a, ctx) {
  return (ctx.alarms || []).some(function (o) {
    if ((o.label || '') !== (a.label || '') || !o.weekdays !== !a.weekdays) return false;
    if (!a.weekdays) return Math.floor(o.at / 6e4) === Math.floor(a.at / 6e4);
    return o.hour === a.hour && o.minute === a.minute && o.weekdays.slice().sort().join() === a.weekdays.slice().sort().join();
  });
}

function setAlarms(s, ctx, forced) {
  var label = alarmLabel(s), b = buildAlarms(s, ctx.now, label, forced);
  if (!b.alarms.length) {
    return reply('你想幾點響呢?', 'What time should it ring?', { pending: { kind: 'alarmTime', text: s } });
  }
  if (b.ask) {
    return reply('係朝早定係夜晚呢?', 'Morning or evening?', {
      pending: { kind: 'ampm', text: s },
      buttons: [{ label: '☀️ 朝早', text: '朝早' }, { label: '🌙 下晝/夜晚', text: '夜晚' }]
    });
  }
  if (b.alarms.some(function (a) { return a.past; })) {
    return reply('嗰個時間已經過咗喇。你想改幾點呢?', 'That time has already passed. What time instead?', { pending: { kind: 'alarmTime', text: label ? '提我' + label : '較鬧鐘' } });
  }
  var parts = b.alarms.map(function (a) { return describe(a, ctx.now); });
  var say = parts.map(function (p) { return p[0]; }).join(',同埋'), en = parts.map(function (p) { return p[1]; }).join(' and ');
  if (b.delay) {                                        // short timers start right away, no question
    var word = b.delay === 30 ? '半個鐘' : b.delay % 60 === 0 ? (b.delay === 120 ? '兩' : zh(b.delay / 60)) + '個鐘' : b.delay < 100 ? (b.delay === 2 ? '兩' : zh(b.delay)) + '分鐘' : null;
    return reply('好,' + (word ? word + '之後' : say) + '會響。', 'OK, ringing ' + en + '.', { action: { type: 'setAlarms', alarms: b.alarms }, buttons: ALARM_SET });
  }
  if (b.alarms.every(function (a) { return alreadySet(a, ctx); })) {
    return reply('呢個鬧鐘已經有喇,' + say + '會響。', 'That alarm is already set. Rings ' + en + '.');
  }
  return confirm('較鬧鐘,' + say, 'Set alarm: ' + en + '.', { type: 'setAlarms', alarms: b.alarms }, '較好喇,' + say + '會響。', 'Done. Rings ' + en + '.');
}

function clockOf(a) { if (a.weekdays && a.weekdays.length) return [a.hour, a.minute]; var d = new Date(a.at); return [d.getHours(), d.getMinutes()]; }

// Which saved alarm does she mean? null = none named.
function matchAlarms(s, ctx) {
  var t = findTimes(s)[0], list = ctx.alarms || [];
  if (t) return list.filter(function (a) {
    var c = clockOf(a);
    return c[1] === t.minute && (t.kind ? c[0] === t.hour : c[0] % 12 === t.hour % 12);
  });
  var named = list.filter(function (a) { return a.label && has(s, a.label); });
  return named.length ? named : null;
}
function listWords(list, ctx) {
  return [list.map(function (a) { return describe(a, ctx.now)[0]; }).join(';'), list.map(function (a) { return describe(a, ctx.now)[1]; }).join('; ')];
}
function pickOne(list, s, kind, ctx) {
  var w = listWords(list, ctx);
  return reply('你有' + countWord(list.length) + '個鬧鐘:' + w[0] + '。係邊一個呢?', 'You have ' + list.length + ': ' + w[1] + '. Which one?', {
    pending: { kind: 'pick', then: kind, text: s },
    buttons: list.slice(0, 4).map(function (a) { var c = clockOf(a); return { label: sayTime(c[0], c[1]), text: sayTime(c[0], c[1]), id: a.id }; })
  });
}
function countWord(n) { return n === 2 ? '兩' : zh(n); }

function cancelAlarms(s, ctx, only) {
  var all = ctx.alarms || [];
  if (!all.length) return reply('你而家冇較到鬧鐘。', 'There are no alarms set in this app.');
  var hit = only || (/全部|所有|晒/.test(s) ? all : matchAlarms(s, ctx));
  if (hit && !hit.length) return reply('搵唔到嗰個鬧鐘。你有:' + listWords(all, ctx)[0] + '。', 'No alarm at that time. You have: ' + listWords(all, ctx)[1] + '.');
  if (!hit) { if (all.length > 1) return pickOne(all, s, 'cancel', ctx); hit = all; }
  var w = listWords(hit, ctx);
  return confirm('取消鬧鐘,' + w[0], 'Cancel alarm: ' + w[1] + '.', { type: 'cancelAlarms', ids: hit.map(function (a) { return a.id; }) }, '取消咗喇。', 'Cancelled.');
}

function editAlarm(s, ctx, only) {
  var all = ctx.alarms || [];
  if (!all.length) return reply('你而家冇較到鬧鐘。你可以話:聽朝七點叫我起身。', 'There are no alarms to change.');
  var cut = s.search(/改做|改到|改成|改為|改去|改/), from = s.slice(0, cut), to = s.slice(cut);
  var hit = only || matchAlarms(from, ctx);
  if (hit && !hit.length) return reply('搵唔到嗰個鬧鐘。你有:' + listWords(all, ctx)[0] + '。', 'No alarm at that time. You have: ' + listWords(all, ctx)[1] + '.');
  if (!hit) { if (all.length > 1) return pickOne(all, s, 'edit', ctx); hit = all; }
  if (hit.length > 1) return pickOne(hit, s, 'edit', ctx);
  var old = hit[0], t = findTimes(to)[0];
  if (!t) return reply('你想改做幾點呢?', 'Change it to what time?', { pending: { kind: 'editTime', id: old.id } });
  var h = t.hour;
  if (!t.kind) { var oh = clockOf(old)[0]; h = oh >= 12 ? h % 12 + 12 : h % 12; }   // keep the same half of the day
  var fresh = { label: old.label };
  if (old.weekdays && old.weekdays.length) { fresh.hour = h; fresh.minute = t.minute; fresh.weekdays = old.weekdays; }
  else {
    var base = resolveDay(findDay(to), ctx.now) || new Date(old.at), d = new Date(base);
    d.setHours(h, t.minute, 0, 0);
    if (t.nextDay && clockOf(old)[0] > 4) d.setDate(d.getDate() + 1);
    if (d.getTime() <= ctx.now) d.setDate(d.getDate() + 1);
    fresh.at = d.getTime();
  }
  var a = describe(old, ctx.now), b = describe(fresh, ctx.now);
  return confirm('將' + a[0] + ',改做' + b[0], 'Change ' + a[1] + ' to ' + b[1] + '.', { type: 'setAlarms', alarms: [fresh], replace: [old.id] }, '改好喇,' + b[0] + '。', 'Changed to ' + b[1] + '.');
}

// ---------- to-do list (saved in Apple's Reminders app) ----------

function addTask(s, ctx) {
  var title = stripTime(s.replace(/^.*?(?:記低|寫低|記住|加落清單|加入清單|加落去|提醒我|提我|記得)/, ''))
    .replace(/^(?:我要|我|要|話|去)(?=.{2})/, '').replace(/(?:落|入|加落|加入)(?:去)?(?:張|個)?(?:清單|list)$/i, '').replace(/(?:呀|啊|啦|喇|吖|唔該)+$/g, '').trim();
  if (!title) return reply('你想我記低啲咩呢?', 'What should I write down?', { pending: { kind: 'task' } });
  var day = resolveDay(findDay(s), ctx.now), t = findTimes(s)[0], due = null, hasTime = false, en = '', say = '';
  if (day || t) {
    var d = day || new Date(new Date(ctx.now).setHours(0, 0, 0, 0));
    var h = t ? t.hour : 9, mi = t ? t.minute : 0;
    if (t && !t.kind && h < 7) h += 12;                 // "三點開會" means 3 PM
    d.setHours(h, mi, 0, 0);
    if (!day && d.getTime() <= ctx.now) d.setDate(d.getDate() + 1);
    due = d.getTime(); hasTime = !!t;
    var w = sayDate(d, ctx.now);
    say = w[0] + (t ? sayTime(h, mi) : '') + ','; en = ' (' + w[1] + (t ? ' ' + enTime(h, mi) : '') + ')';
  }
  return reply('記低咗喇:' + say + title + '。', 'Saved to Reminders: ' + title + en + '.', { buttons: [{ label: '📋 睇清單', text: '睇清單' }], action: { type: 'addTask', title: title, due: due, hasTime: hasTime } });
}
var ADD_TASK = { label: '＋ 記低一樣', text: '記低' };
function listTasks(ctx) {
  var t = ctx.tasks || [];
  if (!t.length) return reply('清單上面冇嘢要做。', 'The to-do list is empty.', { buttons: [ADD_TASK] });
  var top = t.slice(0, 5);
  return reply('你有' + countWord(t.length) + '樣嘢要做:' + top.map(function (x) { return x.title; }).join(';') + (t.length > 5 ? ';仲有其他。' : '。'),
    t.length + ' to do: ' + top.map(function (x) { return x.title; }).join('; ') + (t.length > 5 ? '; and more.' : '.'), { buttons: [ADD_TASK] });
}
function finishTask(s, ctx) {
  var words = s.replace(/搞掂|做完|[做買食交洗寄打]咗|完成|剔走|剔咗|刪除|取消|唔使|清單|我|已經|喇|啦|嘅|呢樣|嗰樣|件事/g, '').trim();
  var t = ctx.tasks || [];
  if (!t.length) return reply('清單上面冇嘢要做。', 'The to-do list is empty.');
  var hit = words ? t.filter(function (x) { return has(x.title, words) || has(words, x.title); }) : (t.length === 1 ? t : []);
  if (hit.length !== 1) {
    var some = (hit.length ? hit : t).slice(0, 4);
    return reply('係邊一樣呢?', 'Which one is finished?', { pending: { kind: 'done' }, buttons: some.map(function (x) { return { label: x.title, text: x.title, id: x.id }; }) });
  }
  return markDone(hit[0]);
}
// "刪除買牛奶", "唔要買牛奶喇": takes it off without marking it done. Returns null if she isn't talking about the list.
function deleteTask(s, ctx) {
  var t = ctx.tasks || [], words = s.replace(/^(?:幫我|唔該|將|把)+/, '').replace(/清單(?:上面?|入面|裡面|度)?嘅?|刪除|刪走|刪咗?|移除|取消|攞走|唔要|唔使|佢|呢樣|嗰樣|件事|喇|啦|呀|嘅$/g, '').trim();
  var hit = words.length > 1 ? t.filter(function (x) { return has(x.title, words) || has(words, x.title); }) : [];
  if (!hit.length && !/清單/.test(s)) return null;
  if (!t.length) return listTasks(ctx);
  if (hit.length !== 1) {
    return reply('想刪除邊一樣呢?', 'Which one should be deleted?', { pending: { kind: 'delete' }, buttons: (hit.length ? hit : t).slice(0, 4).map(function (x) { return { label: x.title, text: x.title, id: x.id }; }) });
  }
  return confirm('刪除「' + hit[0].title + '」', 'Delete: ' + hit[0].title + '.', { type: 'deleteTask', id: hit[0].id }, '刪除咗喇。', 'Deleted.');
}
function markDone(x) { return reply('好嘢,「' + x.title + '」剔咗喇。', 'Checked off: ' + x.title + '.', { action: { type: 'finishTask', id: x.id } }); }

// ---------- getting around (Google Maps) ----------

var RIDE = /uber|的士|叫車|叫架車|打車/i;
var URGENT = /[心胸]口.{0,4}(?:痛|翳|頂住)|胸.{0,2}痛|心臟病|(?:唞|透|抖|呼吸|吸).{0,2}(?:唔到|不到|困難)|唔夠氣|起唔到身|起不來|暈低|暈倒|中風|流好多血|流血不止|食錯藥|食多咗藥|吃錯藥|火燭|着火|著火|chest pain|can'?t breathe|stroke|heart attack|call 911|九一一|911/i;
var SCAM = /(?:有人|打(?:電話|嚟|來)|話我|叫我|呃).*(?:過錢|過數|轉賬|轉錢|匯錢|gift ?card|禮品卡|密碼|驗證碼|社安號|social security|俾錢|保釋)/i;
var LOST = /[蕩盪]失路|迷路|唔識路|唔知(?:道)?(?:自己|我)?喺邊|唔知(?:道)?(?:自己|我)?而家喺邊|^(?:i'?m |i am |im )?lost$/i;
var MODES = { transit: ['搭 bus 或者 subway ', 'by transit'], driving: ['揸車', 'by car'], walking: ['行路', 'on foot'], uber: ['Uber', 'by Uber'] };
function findMode(s) {
  if (RIDE.test(s)) return 'uber';
  if (/揸車|駕車|開車|自己揸/.test(s)) return 'driving';
  if (/行路|步行|走路|行去|行過去/.test(s)) return 'walking';
  if (/搭|坐|巴士|地鐵|火車|公車|公交|小巴|港鐵/.test(s)) return 'transit';
  return null;
}
// Opens Uber with the trip filled in. She still sees the price and presses the button there herself.
function uberURL(dest, origin) {
  return 'https://m.uber.com/ul/?action=setPickup&' + (origin ? 'pickup[formatted_address]=' + encodeURIComponent(origin) : 'pickup=my_location') +
    '&dropoff[formatted_address]=' + encodeURIComponent(dest);
}
function mapsURL(dest, mode, origin) {
  return 'https://www.google.com/maps/dir/?api=1' + (origin ? '&origin=' + encodeURIComponent(origin) : '') +
    '&destination=' + encodeURIComponent(dest) + '&travelmode=' + mode + (mode === 'driving' && !origin ? '&dir_action=navigate' : '');
}
function tidyPlace(p) {
  return p.replace(/^(?:去|到|返)/, '').replace(/(?:呀|啊|啦|喇|吖|呢|嘅|唔該|點樣去|點去|點行|點搭車?|要點樣?|應該|搭咩車|要搭咩車|搭咩巴士|坐咩車|邊度)+$/g, '')
    .replace(/嘅?(?:巴士|公車|車)$/, '').replace(/(?:點樣|點|應該|要)$/, '').replace(/(?:搭|坐)(?:巴士|地鐵|火車|公車|車|小巴)(?:去)?$/, '').trim();
}
function go(dest, mode, origin, ctx) {
  var place = dest, words = dest;
  if (/^(?:屋企|我屋企|家|家裏|家裡|屋)$/.test(dest)) {
    if (!ctx.home) return reply('我未知道你屋企地址。叫屋企人喺設定度加返。', 'Home address is not set. Add it in Family settings.');
    place = ctx.home; words = '屋企';
  }
  if (!mode) return reply('去' + words + ',你想搭 bus、subway,定係揸車呢?', 'To ' + dest + ': transit or driving?', {
    pending: { kind: 'mode', dest: dest, origin: origin || null },
    buttons: [{ label: '🚌 Bus / subway', text: '搭車' }, { label: '🚗 揸車', text: '揸車' }, { label: '🚕 Uber', text: 'Uber' }]
  });
  if (mode === 'uber') return reply('好,開 Uber 去' + words + '。睇清楚價錢先好撳。', 'Opening Uber to ' + dest + '. Check the price before you press.', {
    action: { type: 'open', url: uberURL(place, origin), recent: (words === '屋企' ? '返屋企' : '去 ' + words) + ' (Uber)' }
  });
  return reply('好,幫你搵點樣' + MODES[mode][0] + '去' + words + '。', 'Opening Google Maps to ' + dest + ' ' + MODES[mode][1] + '.', {
    action: { type: 'open', url: mapsURL(place, mode, origin), recent: (words === '屋企' ? '返屋企' : '去 ' + words) + ' (' + { transit: 'bus / subway', driving: '揸車', walking: '行路' }[mode] + ')' }
  });
}
function directions(s, ctx) {
  var mode = findMode(s), origin = null, m = s.match(/(?:由|從)(.+?)(?:去|到)(.+)$/);
  if (m) { origin = m[1].replace(/(?:搭|坐)(?:巴士|地鐵|火車|車)$|揸車$|行路$/, '').trim(); return go(tidyPlace(m[2]), mode, /^(?:呢度|而家)/.test(origin) ? null : origin, ctx); }
  if (/(?:返|番|回)(?:屋企|家)/.test(s)) return go('屋企', mode, null, ctx);
  m = s.match(/(?:點樣|點)去(.+)$/) || s.match(/(?:帶我去|我想去|我要去|想去|要去|車去|士去|鐵去|路去|行去|坐去|去到|導航去|導航到|去)(.+)$/);
  var dest = m ? tidyPlace(m[1]) : '';
  if (!dest || /^(?:邊|邊度|咩)$/.test(dest)) return reply('你想去邊度呢?', 'Where would you like to go?', { pending: { kind: 'dest', mode: mode } });
  return go(dest, mode, null, ctx);
}
// "I need gas", "the car is out of gas": she wants a gas station, whatever words she uses.
var GAS = /入油|(?:入|加|冇|冇晒|要)油站|加油|冇油|冇晒油|汽油|油站/;
function nearby(s) {
  if (GAS.test(s)) s = '附近 gas station';
  var q = s.replace(/附近|呢度|喺|最近嘅?|周圍|邊度有|邊度|有冇|有無|有咩|幫我|幫手|搵下|搵|間|我想|我要|嘅|呀|呢|啊|有/g, '').trim();
  if (!q) return reply('你想搵啲咩呢?', 'What are you looking for?', { pending: { kind: 'near' } });
  return reply('好,幫你搵附近嘅' + q + '。', 'Searching Google Maps for nearby: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + ' 附近'), recent: '附近 ' + q } });
}

// Opening an app by its name. Names stay in English, the way she says them.
var APPS = [
  [/\btransit\b/i, 'Transit', 'transit://'], [/youtube/i, 'YouTube', 'https://www.youtube.com'], [/we ?chat|微信/i, 'WeChat', 'weixin://'],
  [/google ?maps?|地圖/i, 'Google Maps', 'https://www.google.com/maps'], [/chrome|google/i, 'Google', 'https://www.google.com']
];
function appNamed(s) {
  if (!/^(?:唔該|幫我|我想|我要)*(?:打開|開|open|睇下|睇|去)(?:個|返)? ?[A-Za-z 微信地圖]+(?:呀|啦|喇)?$/i.test(s)) return null;
  return APPS.filter(function (a) { return a[0].test(s); })[0] || null;
}
function openApp(s) {
  var a = appNamed(s);
  return reply('好,開 ' + a[1] + '。', 'Opening ' + a[1] + '.', { action: { type: 'open', url: a[2] } });
}

function webSearch(s) {
  var q = s.replace(/^(?:幫我|唔該|你|我想|上網| )*(?:搜尋|搜索|搜|查)(?:一下|下)?/, '').replace(/搵一下|查一下|幫我|唔該|我想|上網|[上喺]?\s*(?:google|谷歌)\s*(?:上面|度|下(?![晝午]))?|搵下|搵|查下|查|睇下|呀$|呢$/gi, '').replace(/(?:需)?要咩材料|用咩材料|有咩材料|咩材料|嘅材料/, ' 材料').replace(/\s+/g, ' ').trim();
  if (!q) return reply('你想搵啲咩呢?', 'What are you looking for?', { pending: { kind: 'web' } });
  return reply('好,幫你上 Google 搵' + q + '。', 'Searching Google for: ' + q + '.', { action: { type: 'open', url: 'https://www.google.com/search?q=' + encodeURIComponent(q), recent: 'Google: ' + q } });
}

// ---------- "again": recent places and searches ----------

function again(ctx) {
  var list = (ctx.recents || []).slice(0, 4);
  if (!list.length) return reply('暫時未有嘢可以再嚟。', 'Nothing recent to repeat yet.');
  return reply('你想再嚟邊一個呢?', 'Which one again?', {
    pending: { kind: 'again' }, buttons: list.map(function (r) { return { label: r.title, text: r.title, id: r.id }; })
  });
}
function openAgain(r) { return reply('好,再開多次。', 'Opening again: ' + r.title + '.', { action: { type: 'open', url: r.url, recent: r.title } }); }

// ---------- how-tos ----------

function listHowTos(ctx) {
  var list = (ctx.howtos || []).slice(0, 5);
  if (!list.length) return reply('暫時未有教學。叫屋企人加返。', 'No how-tos saved yet. Add some in Family settings.');
  return reply('我識教你呢啲:' + list.map(function (h) { return h.title; }).join('、') + '。你想學邊樣呢?', 'I can teach you these. Which one?', {
    buttons: list.map(function (h) { return { label: h.title, text: '點樣' + h.title, id: h.id }; })
  });
}
function howTo(s, ctx) {
  var list = ctx.howtos || [];
  var hit = list.filter(function (h) { return [h.title].concat(h.keywords || []).some(function (k) { return k && has(s, k); }); })[0];
  if (hit && hit.steps.length) return step(hit, 0);
  var q = s.replace(/^(?:可唔可以|可以|唔該|你|幫我|我想知|我想學)*/, '').replace(/(?:呀|呢|啊|吖)+$/, '').replace(/[上喺]?\s*youtube\s*(?:上面|度)?/gi, '').replace(/^\s*(?:搵片|睇片|搵下|搵|睇下|睇)(?:教我)?/, '').trim();
  return reply('好,我喺 YouTube 搵片教你。', 'No family instructions for that, so searching YouTube for: ' + q + '.', { action: { type: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), recent: 'YouTube: ' + q } });
}
function step(h, i) {
  var last = i === h.steps.length - 1;
  return reply('第' + zh(i + 1) + '步:' + h.steps[i] + (last ? '。做完就得喇。' : ''), 'Step ' + (i + 1) + ' of ' + h.steps.length + ': ' + h.steps[i], {
    pending: { kind: 'steps', id: h.id, i: i },
    buttons: (last ? [{ label: '✓ 搞掂', text: '搞掂' }] : [{ label: '下一步 ▶', text: '下一步' }]).concat([{ label: '🔁 再講', text: '再講' }])
  });
}

// ---------- weather ----------
// Places she is likely to ask about: [names she uses, English, latitude, longitude]. Anywhere else, the iPhone looks it up.
var CITIES = [
  ['廣州|guangzhou|canton', 'Guangzhou, China', 23.13, 113.26], ['香港|hong ?kong', 'Hong Kong', 22.32, 114.17], ['深圳|shenzhen', 'Shenzhen, China', 22.54, 114.06],
  ['澳門|macau', 'Macau', 22.2, 113.55], ['珠海|zhuhai', 'Zhuhai, China', 22.27, 113.58], ['中山|zhongshan', 'Zhongshan, China', 22.52, 113.39], ['佛山|foshan', 'Foshan, China', 23.02, 113.12],
  ['東莞|dongguan', 'Dongguan, China', 23.02, 113.75], ['江門|jiangmen', 'Jiangmen, China', 22.58, 113.08], ['台山|臺山|taishan|toisan', 'Taishan, China', 22.25, 112.79], ['開平|kaiping', 'Kaiping, China', 22.38, 112.7],
  ['恩平|enping', 'Enping, China', 22.18, 112.31], ['新會|xinhui', 'Xinhui, China', 22.46, 113.03], ['順德|shunde', 'Shunde, China', 22.81, 113.29], ['福州|fuzhou', 'Fuzhou, China', 26.07, 119.3],
  ['北京|beijing', 'Beijing, China', 39.9, 116.41], ['上海|shanghai', 'Shanghai, China', 31.23, 121.47], ['台北|臺北|taipei', 'Taipei, Taiwan', 25.03, 121.57],
  ['法拉盛|flushing', 'Flushing, NY', 40.77, -73.82], ['布魯克林|布碌崙|brooklyn', 'Brooklyn, NY', 40.65, -73.95], ['紐約|new york', 'New York, NY', 40.71, -74.01],
  ['三藩市|舊金山|san fran(?:cisco)?', 'San Francisco, CA', 37.77, -122.42], ['洛杉磯|羅省|los angeles', 'Los Angeles, CA', 34.05, -118.24], ['波士頓|boston', 'Boston, MA', 42.36, -71.06],
  ['費城|philadelphia', 'Philadelphia, PA', 39.95, -75.17], ['華盛頓|washington', 'Washington, DC', 38.91, -77.04], ['芝加哥|chicago', 'Chicago, IL', 41.88, -87.63], ['西雅圖|seattle', 'Seattle, WA', 47.61, -122.33],
  ['拉斯維加斯|las vegas|vegas', 'Las Vegas, NV', 36.17, -115.14], ['邁阿密|miami', 'Miami, FL', 25.76, -80.19], ['夏威夷|檀香山|hawaii|honolulu', 'Honolulu, HI', 21.31, -157.86],
  ['多倫多|toronto', 'Toronto, Canada', 43.65, -79.38], ['溫哥華|vancouver', 'Vancouver, Canada', 49.28, -123.12], ['倫敦|london', 'London, UK', 51.51, -0.13],
  ['新加坡|singapore', 'Singapore', 1.35, 103.82], ['東京|tokyo', 'Tokyo, Japan', 35.68, 139.69]
];
var WEATHER = /天氣|氣溫|落[唔緊]?(?:落)?雨|下雨|下不下雨|有冇雨|落雪|下雪|幾多度|多少度|幾度(?!假)|凍唔凍|冷不冷|熱唔熱|熱不熱|(?:帶|擔)(?:遮|把遮|雨傘|傘)|\b(?:weather|temperature|forecast|raining|rain|snow|umbrella)\b/i;

function weather(s, ctx) {
  var city = null, i, m;
  for (i = 0; i < CITIES.length && !city; i++) if ((m = s.match(new RegExp(CITIES[i][0], 'i')))) city = { zh: CITIES[i][0].split('|')[0], en: CITIES[i][1], lat: CITIES[i][2], lon: CITIES[i][3] };
  var day = /\btomorrow\b/i.test(s) ? { offset: 1 } : findDay(s), d = day.weekdays ? null : resolveDay(day, ctx.now), n = 0;
  if (d) { var t0 = new Date(ctx.now); t0.setHours(0, 0, 0, 0); n = Math.round((d - t0) / 864e5); }
  if (n < 0 || n > 7) return reply('我淨係睇到未來七日嘅天氣。', 'Only the next 7 days are available.');
  var other = '';
  if (!city) {
    other = s.replace(WEATHER, ' ').replace(new RegExp(WEATHER.source, 'gi'), ' ')
      .replace(/\b(?:what'?s|what|how'?s|how|is|it|the|will|going|to|in|at|for|like|of|today|tomorrow|now|please|check|look|up|tell|me|do|i|need|an?|there|be)\b/gi, ' ')
      .replace(/下?個?(?:星期|禮拜)[一二三四五六日天]|大後日|後日|聽日|今日|聽朝|今朝|今晚|聽晚|朝早|下晝|夜晚|晚上|中午|而家|依家|未來|呢幾日|這幾天/g, ' ')
      .replace(/幫我|幫手|唔該|麻煩|請問|我想知道?|我想|想知道?|話我知|話俾我聽|告訴我|知唔知道?|上網|(?:查|搵|搜尋|搜索|搜|睇|看)(?:一下|下|睇|看)?|預報|情況|會唔會|會不會|使唔使|要唔要|要不要|用不用|需唔需要|好唔好|好不好|出街|出門|好好|幾好|很好|真好|不錯|唔錯|唔好|點樣|點呀|如何|係咩|有冇|嗰邊|嗰度|那邊|那裡|呢度|這裡|外面|出面/g, ' ')
      .replace(/^[\s點嘅喺在會係我你]+|[\s點嘅呀啊呢嗎啦喇會係咩]+$/g, '').replace(/\s+/g, ' ').trim();
    if (/^[一-鿿]$/.test(other)) other = '';
  }
  return reply('等等,我睇下天氣。', 'Checking the weather' + (city ? ' in ' + city.en : other ? ' in ' + other : '') + '.', {
    action: { type: 'weather', place: city ? city.zh : other, placeEn: city ? city.en : '', lat: city ? city.lat : null, lon: city ? city.lon : null, day: n }
  });
}

// The iPhone fetches the numbers; this turns them into his words. w: { place, day, temp, hi, lo, code, rain, unit }
function sky(c) {
  if (c <= 1) return ['好天', '晴天', 'Sunny', 'sun.max.fill'];
  if (c === 2) return ['多雲', '多雲', 'Partly cloudy', 'cloud.sun.fill'];
  if (c === 3) return ['陰天', '陰天', 'Cloudy', 'cloud.fill'];
  if (c === 45 || c === 48) return ['有霧', '有霧', 'Fog', 'cloud.fog.fill'];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['落雪', '下雪', 'Snow', 'cloud.snow.fill'];
  if (c >= 95) return ['行雷落雨', '打雷下雨', 'Thunderstorms', 'cloud.bolt.rain.fill'];
  return ['落雨', '下雨', 'Rain', 'cloud.rain.fill'];
}
// "下晝三點" out loud, "下午 3点" in a row of the list.
function hourName(h) { return sayTime(h, 0).replace(/正$/, ''); }
function hourLabel(h) { return (h < 5 ? '凌晨' : h < 12 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上') + ' ' + (h % 12 || 12) + '點'; }
function isWet(c, rain) { var s = sky(c)[2]; return s === 'Rain' || s === 'Thunderstorms' || (rain >= 50 && s !== 'Snow'); }
function weatherJSON(json) {
  var w = JSON.parse(json), k = sky(w.code), f = w.unit !== 'C', hi = Math.round(w.hi), lo = Math.round(w.lo), now = Math.round(w.temp);
  var wet = w.rain >= 50 || k[2] === 'Rain' || k[2] === 'Thunderstorms', cold = hi < (f ? 45 : 7), hot = hi > (f ? 90 : 32), snow = k[2] === 'Snow';
  // With the hours at hand, say when the rain starts instead of just "some time today".
  var hours = w.hours || [], later = null;
  if (hours.length) {
    var first = hours.filter(function (x) { return isWet(x.code, x.rain); })[0];
    wet = !!first || (w.day === 0 && isWet(w.code, 0));
    if (first && first !== hours[0] && !(w.day === 0 && isWet(w.code, 0))) later = first.h;
  }
  var day = w.day === 0 ? ['而家', '現在', 'now'] : w.day === 1 ? ['聽日', '明天', 'tomorrow'] : [w.day === 2 ? '後日' : zh(w.day) + '日之後', w.day === 2 ? '後天' : zh(w.day) + '天後', 'in ' + w.day + ' days'];
  var tip = snow ? ['路滑,小心行。', '路滑,走路小心。', 'Slippery, walk carefully.'] : wet && later != null ? [hourName(later) + '左右會落雨,記得帶遮。', toMandarin(hourName(later)) + '左右會下雨,記得帶傘。', 'Rain around ' + enTime(later, 0).replace(':00', '') + '. Bring an umbrella.'] : wet ? ['記得帶遮。', '記得帶傘。', 'Bring an umbrella.'] : cold ? ['好凍,著多件衫。', '很冷,多穿件衣服。', 'Cold, dress warmly.'] : hot ? ['好熱,飲多啲水。', '很熱,多喝水。', 'Hot, drink water.'] : ['唔使帶遮。', '不用帶傘。', 'No umbrella needed.'];
  var make = function (i, deg) {
    return punctuate(w.place + day[i] + (w.day === 0 ? ' ' + now + deg : '') + ',' + k[i] + '。最高 ' + hi + deg + ',最低 ' + lo + deg + '。' + tip[i]).replace(/^ /, '');
  };
  var unit = f ? '°F' : '°C', other = w.place ? w.place : '';
  return JSON.stringify({
    say: make(w.mandarin ? 1 : 0, ' 度'), show: make(1, unit), icon: k[3],
    hours: hours.map(function (x, i) {
      var now0 = w.day === 0 && i === 0, s = sky(now0 ? w.code : x.code), damp = isWet(now0 ? w.code : x.code, x.rain);
      if (damp && s[2] !== 'Rain' && s[2] !== 'Thunderstorms') s = ['', '可能下雨', 'Maybe rain', 'cloud.rain.fill'];
      return { time: now0 ? '現在' : hourLabel(x.h), timeEn: now0 ? 'Now' : enTime(x.h, 0).replace(':00', ''), word: s[1], wordEn: s[2], temp: Math.round(now0 ? w.temp : x.temp) + unit, icon: (x.h >= 19 || x.h < 6) && s[3] === 'sun.max.fill' ? 'moon.stars.fill' : s[3], wet: damp };
    }),
    en: (w.placeEn ? w.placeEn + ' ' : '') + day[2] + (w.day === 0 ? ': ' + now + unit : '') + ', ' + k[2].toLowerCase() + '. High ' + hi + ', low ' + lo + '. ' + tip[2],
    buttons: [w.day === 0 ? { label: '明天呢?', text: other + '聽日天氣', en: 'Tomorrow?' } : { label: '今天呢?', text: other + '今日天氣', en: 'Today?' }]
  });
}

// ---------- what time is it somewhere else? ----------
var ZONES = [
  ['三藩市|舊金山|san fran(?:cisco)?', 'San Francisco', 'America/Los_Angeles'], ['洛杉磯|羅省|los angeles', 'Los Angeles', 'America/Los_Angeles'], ['西雅圖|seattle', 'Seattle', 'America/Los_Angeles'], ['拉斯維加斯|las vegas|vegas', 'Las Vegas', 'America/Los_Angeles'],
  ['加州|加利福尼亞|california|西岸|west coast', 'California', 'America/Los_Angeles'], ['芝加哥|chicago', 'Chicago', 'America/Chicago'], ['德州|得州|texas|休斯頓|houston|達拉斯|dallas', 'Texas', 'America/Chicago'], ['丹佛|denver|colorado', 'Denver', 'America/Denver'],
  ['夏威夷|檀香山|hawaii|honolulu', 'Hawaii', 'Pacific/Honolulu'], ['紐約|new york|法拉盛|flushing|布魯克林|brooklyn|東岸|east coast', 'New York', 'America/New_York'], ['波士頓|boston', 'Boston', 'America/New_York'], ['費城|philadelphia', 'Philadelphia', 'America/New_York'], ['華盛頓|washington', 'Washington', 'America/New_York'], ['邁阿密|佛羅里達|miami|florida', 'Florida', 'America/New_York'],
  ['多倫多|toronto', 'Toronto', 'America/Toronto'], ['溫哥華|vancouver', 'Vancouver', 'America/Vancouver'],
  ['廣州|guangzhou|canton', 'Guangzhou', 'Asia/Shanghai'], ['深圳|shenzhen', 'Shenzhen', 'Asia/Shanghai'], ['台山|臺山|taishan|toisan', 'Taishan', 'Asia/Shanghai'], ['福州|fuzhou', 'Fuzhou', 'Asia/Shanghai'], ['北京|beijing', 'Beijing', 'Asia/Shanghai'], ['上海|shanghai', 'Shanghai', 'Asia/Shanghai'],
  ['珠海|中山|佛山|東莞|江門|開平|恩平|新會|順德', '', 'Asia/Shanghai'], ['中國|大陸|china', 'China', 'Asia/Shanghai'], ['香港|hong ?kong', 'Hong Kong', 'Asia/Hong_Kong'], ['澳門|macau', 'Macau', 'Asia/Macau'], ['台北|臺北|台灣|臺灣|taipei|taiwan', 'Taiwan', 'Asia/Taipei'],
  ['新加坡|singapore', 'Singapore', 'Asia/Singapore'], ['馬來西亞|吉隆坡|malaysia', 'Malaysia', 'Asia/Kuala_Lumpur'], ['泰國|曼谷|thailand|bangkok', 'Thailand', 'Asia/Bangkok'], ['越南|vietnam', 'Vietnam', 'Asia/Ho_Chi_Minh'], ['菲律賓|philippines|manila', 'Philippines', 'Asia/Manila'],
  ['日本|東京|大阪|japan|tokyo|osaka', 'Japan', 'Asia/Tokyo'], ['韓國|首爾|korea|seoul', 'Korea', 'Asia/Seoul'], ['英國|倫敦|london|england', 'London', 'Europe/London'], ['法國|巴黎|france|paris', 'Paris', 'Europe/Paris'], ['德國|germany|berlin', 'Germany', 'Europe/Berlin'], ['意大利|義大利|羅馬|italy|rome', 'Italy', 'Europe/Rome'],
  ['悉尼|雪梨|sydney', 'Sydney', 'Australia/Sydney'], ['墨爾本|melbourne', 'Melbourne', 'Australia/Melbourne']
];
function otherTime(text, ctx) {
  var raw = String(text || '').replace(/[，。？！,.?!]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!/幾點|咩時間|什麼時間|幾多點|what(?:'?s| is)? (?:the )?time|time (?:is it|in|now)|時差/i.test(raw)) return null;
  if (/提我|提醒|叫我|鬧鐘|開門|閂門|關門|開檔|收工|食藥|吃藥|巴士|\bbus\b|\btrain\b|地鐵|飛機|航班|天氣|落雨|日出|日落|幾點(?:鐘)?(?:到|開|嚟|來|走|去|飛)|\b(?:open|close|arrive|leave|start|remind|alarm)/i.test(raw)) return null;
  var i, m;
  for (i = 0; i < ZONES.length; i++) if ((m = raw.match(new RegExp(ZONES[i][0], 'i')))) {
    // say it the way she did; an English name stays English
    return zoneReply(/[A-Za-z]/.test(m[0]) ? ZONES[i][1] : m[0], ZONES[i][1] || m[0], ZONES[i][2], ctx);
  }
  var place = raw.replace(/what(?:'?s| is)? (?:the )?time(?: is it)?|time (?:is it|in|now)|\b(?:right now|now|currently|in|at|the|is|it|local|please|there|here|today)\b/ig, ' ')
    .replace(/而家|依家|現在|目前|今日|今天|當地|嗰邊|嗰度|那邊|那裡|呢度|這裡|時間|時差|幾點鐘?|幾多點|咩時間|什麼時間|請問|唔該|話我知|告訴我|想知道?|我|你|知唔知道?|係|是|喺|在|嘅|的|呀|啊|呢|了|有|同|幾多|多少|咩|鐘/g, ' ').replace(/\s+/g, ' ').trim();
  if (place.length < 2) return null;                         // just "what time is it": here
  return reply('等等,我睇下嗰度幾點。', 'Looking up the time in ' + place + '.', { action: { type: 'time', place: place } });
}
function zoneReply(place, en, zone, ctx) {
  var there = new Date(new Date(ctx.now).toLocaleString('en-US', { timeZone: zone })), here = new Date(ctx.now);
  if (isNaN(there)) return null;
  var h = there.getHours(), m = there.getMinutes(), diff = Math.round((there - here) / 9e5) / 4, days = Math.round((new Date(there.getFullYear(), there.getMonth(), there.getDate()) - new Date(here.getFullYear(), here.getMonth(), here.getDate())) / 864e5);
  var n = Math.abs(diff), whole = Math.floor(n), amount = function (half, one) { return (whole ? (whole === 2 ? '兩' : zh(whole)) : '') + (n % 1 === 0.5 ? (whole ? '個半' : '半個') : n % 1 ? '個幾' : '個') + one; };
  var day = [['尋日', '昨天'], ['今日', '今天'], ['聽日', '明天']][days + 1] || ['', ''], gap = !diff ? ['同呢度一樣。', '和這裡一樣。'] : [(diff > 0 ? '快過呢度' : '慢過呢度') + amount(0, '鐘') + '。', '比這裡' + (diff > 0 ? '快' : '慢') + amount(0, '小時') + '。'];
  var late = h >= 22 || h < 7, part = h < 5 ? '凌晨' : h < 12 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上';
  var r = reply(place + '而家係' + (days ? day[0] : '') + sayTime(h, m) + '。' + gap[0] + (late && diff ? '嗰邊而家好夜,可能瞓咗。' : ''),
    'It is ' + enTime(h, m) + (days ? (days > 0 ? ' tomorrow' : ' yesterday') : '') + ' in ' + en + '. ' + (diff ? tidyNumber(n) + ' hour' + (n === 1 ? '' : 's') + (diff > 0 ? ' ahead of' : ' behind') + ' here.' : 'Same as here.') + (late && diff ? ' They may be asleep.' : ''));
  r.written = punctuate(place + '現在是' + (days ? day[1] : '') + part + ' TIME。' + gap[1] + (late && diff ? '那裡很晚了,可能睡了。' : '')).replace('TIME', (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m);
  return r;
}
// The iPhone looked up a place that isn't in the table. q: { place, placeEn, zone, now, mandarin }
function timeJSON(json) {
  var q = JSON.parse(json), r = zoneReply(q.place, q.placeEn || q.place, q.zone, q);
  return JSON.stringify({ say: q.mandarin ? r.written : r.say, show: r.written, en: r.en, icon: 'clock', buttons: [] });
}

// ---------- buses, with no place named ----------
var ROUTE = /(?:^|[^A-Za-z])((?:Q|B|M|S|BX|BM|QM|SIM|X)\d{1,3})(?![\dA-Za-z])/i;
var BUS = /巴士|公車|公交|\bbus(?:es)?\b/i;
function busOnly(s) {
  if (!BUS.test(s) && !(ROUTE.test(s) && /幾時|幾點|幾耐|到|嚟|來|when|next/i.test(s))) return false;
  var x = s.replace(/(?:幾時|幾點|幾耐|多久|咩時候|咩時間|就快|快要?|仲未|仲有幾耐|先)(?:會|先|再)?(?:到|嚟|來)|到(?:咗|未|站|了)|去(?=坐|搭)|(?:等|搭|坐).{0,2}去(?=$)/g, '');
  return !/(?:去|返|回|到|\bto\b)(?!\s*$)/i.test(x) || /(?:去|到)邊/.test(x);
}
function buses(s, ctx) {
  var route = s.match(ROUTE);
  if (/(?:想|要|去)(?:去)?(?:搭|坐)(?:架|部)?(?:巴士|公車|公交車?)|i (?:want|need).*bus/i.test(s) && !route && !/附近|站|幾/.test(s)) return reply('你想搭 bus 去邊度呢?', 'Where do you want to go by bus?', {
    pending: { kind: 'dest', mode: 'transit' }, buttons: [{ label: '🚏 附近 bus 站', text: '附近巴士站' }]
  });
  var here = /附近|呢度|這裡|這裏|身邊|最近|邊個站|站(?:喺|在)|nearby|near me|closest/i.test(s);
  if (ctx && ctx.busServer && (here || !ctx.busStop)) return reply('等等,我睇下附近嘅 bus。', 'Checking buses near her.', { action: { type: 'bus', near: true, line: route ? route[1].toUpperCase() : '' } });
  if (ctx && ctx.busStop && !here) return reply('等等,我睇下架 bus。', 'Checking the bus.', { action: { type: 'bus', line: route ? route[1].toUpperCase() : '' } });
  if (route) return reply('好,幫你睇 ' + route[1].toUpperCase() + ' 幾時到。揀返你個站。', 'Opening MTA Bus Time for ' + route[1].toUpperCase() + '. Pick the stop.', {
    action: { type: 'open', url: 'https://bustime.mta.info/m/?q=' + route[1].toUpperCase(), recent: 'Bus ' + route[1].toUpperCase() }
  });
  return reply('好,幫你搵附近嘅 bus 站。撳個站就見到幾時到。', 'Opening Google Maps: bus stops nearby. Tap a stop to see arrival times.', {
    action: { type: 'open', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('bus stop'), recent: '附近 bus 站' }
  });
}

// The server sends the times; this turns them into his words. b: { name, line, buses: [{ line, to, min }] }
function busJSON(json) {
  var b = JSON.parse(json), all = b.buses || [], list = b.line ? all.filter(function (x) { return x.line.toUpperCase().replace('-SBS', '') === b.line; }) : all, x = list[0];
  var near = [{ label: '📍 附近其他 bus', text: '附近巴士站', en: 'Other buses nearby' }];
  if (!x) {
    var which = b.line || 'bus';
    return JSON.stringify({ say: punctuate(b.mandarin ? '暫時沒有 ' + which + ' 來。' : '暫時未有 ' + which + ' 嚟。'), show: punctuate('暫時沒有 ' + which + ' 來。'), en: 'No ' + which + ' on the way right now.', icon: 'bus.fill', buttons: near, rows: [] });
  }
  var next = list.slice(1).filter(function (y) { return y.line === x.line && y.to === x.to; })[0];
  var say = function (m) { return m ? (x.min < 1 ? x.line + ' 快到了!' : x.line + ' 還有 ' + x.min + ' 分鐘到。') + (next ? '再下一班,' + next.min + ' 分鐘。' : '') : (x.min < 1 ? x.line + ' 就嚟到喇!' : x.line + ' 仲有 ' + x.min + ' 分鐘到。') + (next ? '再下一班,' + next.min + ' 分鐘。' : ''); };
  return JSON.stringify({
    say: punctuate(say(b.mandarin)), show: punctuate((x.min < 1 ? x.line + ' 快到了!' : x.line + ' 還有 ' + x.min + ' min 到。') + (next ? '再下一班:' + next.min + ' min。' : '')),
    en: x.line + ' to ' + x.to + (x.min < 1 ? ' is arriving.' : ' in ' + x.min + ' min.') + (next ? ' The one after: ' + next.min + ' min.' : ''), icon: 'bus.fill', buttons: near, rows: list.slice(0, 4)
  });
}

// Stops around her. n: { line, stops: [{ stop, name, meters, buses }] }, nearest first.
function nearBusJSON(json) {
  var n = JSON.parse(json), i = n.mandarin ? 1 : 0, rides = [], seen = {};
  (n.stops || []).forEach(function (s) { (s.buses || []).forEach(function (b) { var k = b.line + '|' + b.to; if (!seen[k]) { seen[k] = 1; rides.push({ line: b.line, to: b.to, min: b.min }); } }); });
  rides.sort(function (a, c) { return a.min - c.min; });
  var trip = [{ label: '🗺️ 打開地圖', text: '開地圖搵巴士站', en: 'Open the map' }];
  if (!rides.length) {
    var w = n.line || 'bus';
    return JSON.stringify({ say: punctuate(['附近暫時未有 ' + w + ' 嚟。', '附近暫時沒有 ' + w + ' 來。'][i]), show: punctuate('附近暫時沒有 ' + w + ' 來。'), en: 'No ' + w + ' coming nearby right now.', icon: 'bus.fill', buttons: trip });
  }
  var wait = function (m, j) { return m < 1 ? ['就嚟到', '快到了'][j] : ['仲有 ' + m + ' 分鐘', '還有 ' + m + ' 分鐘'][j]; }, nice = function (x) { return x.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); }); };
  var words = function (j, written) {
    if (n.line) return n.line + ':' + rides.slice(0, 2).map(function (r) { var t = wait(r.min, j); return '去 ' + nice(r.to) + ' ' + (written ? t.replace(/ 分鐘/, ' min') : t); }).join(',') + '。';
    var f = wait(rides[0].min, j), others = rides.slice(1).map(function (r) { return r.line; }).filter(function (l, k, a) { return l !== rides[0].line && a.indexOf(l) === k; }).slice(0, 3);
    return ['附近最快係 ', '附近最快的是 '][j] + rides[0].line + ',' + (written ? f.replace(/ 分鐘/, ' min') : f) + '。' + (others.length ? ['仲有 ', '還有 '][j] + others.join('、') + '。' : '');
  };
  return JSON.stringify({ say: punctuate(words(i)), show: punctuate(words(1, true)), icon: 'bus.fill', buttons: trip,
    en: n.line ? n.line + ': ' + rides.slice(0, 2).map(function (r) { return 'to ' + nice(r.to) + ' in ' + r.min + ' min'; }).join(', ') + '.' : 'Soonest nearby: ' + rides[0].line + ' in ' + rides[0].min + ' min.' });
}

// ---------- just the words to look up ----------
// "幫我喺 YouTube 搵下番茄炒蛋嘅食譜" and "search for tomato egg recipe on YouTube" -> only the dish.
function searchWords(text) {
  var q = String(text || '').replace(/[，。？！,?!]/g, ' ')
    .replace(/(?:打開|喺|在|上|去|到|用|開)?\s*(?:\b(?:on|in|at|from|using|open)\s+)?(?:you ?tube|油管|google|谷歌)\s*(?:上面|裡面|裏面|入面|網站|上|度|裡|裏)?/gi, ' ').trim(), before;
  do {
    before = q;
    q = q.replace(/^(?:都都|幫我|幫手|幫忙|唔該|麻煩你?|請你?|你|可唔可以|可不可以|可以|能不能|我想要|我想|我要|想|要|上網|去|同我|and|then|然後|再|呀|啊)\s*/i, '')
      .replace(/^(?:please|can you|could you|help me|i want to|i want|i'?d like to|hey)\s+/i, '')
      .replace(/^(?:搜尋|搜索|搜查|搜|尋找|搵|找|查|睇|看)(?:一下|下|吓|睇|看|返)?\s*/, '')
      .replace(/^(?:search(?:ing)?(?: up)?(?: for)?|look(?:ing)?(?: up| for)?|find(?: me)?|show me|watch|play)(?:\s+|$)/i, '')
      .replace(/^(?:for|(?:a |some )?(?:videos?|clips?) (?:of|about|for|on)|有冇|有沒有|關於|一個|一啲|一些|啲|教我)\s*/i, '');
  } while (q !== before);
  return q.replace(/(?:嘅|的)?(?:影片|視頻|短片|片|videos?)?(?:俾我|給我)?(?:睇下|睇|看看|看)?(?:呀|啊|啦|喇|呢|吧|嗎|吖)*\s*$/i, '').replace(/(?:嘅|的)(?=食譜|做法|煮法|材料)/g, ' ').replace(/\s+/g, ' ').trim();
}
function youTube(text) {
  var q = searchWords(text);
  if (!q) return reply('你想喺 YouTube 睇咩呢?', 'What do you want to watch on YouTube?', { pending: { kind: 'youtube' } });
  return reply('好,喺 YouTube 搵' + q + '。', 'Searching YouTube for: ' + q + '.', { action: { type: 'open', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), recent: 'YouTube: ' + q } });
}

// Whole sentences in English. The word-by-word swap below is only for English words inside Chinese.
function inEnglish(text, ctx) {
  var x = String(text || '').trim().replace(/[.?!]+$/, ''), m;
  if (/[一-鿿]/.test(x) || /remind|alarm|wake|note|list|write/i.test(x)) return null;
  if (/you ?tube/i.test(x) && searchWords(x)) return youTube(x);
  if (WEATHER.test(x)) return weather(x, ctx);
  if ((m = x.match(/^(?!.*\bhow\b.*\b(?:use|make|cook)\b).*?\b(?:bus|train|subway|transit|take me|go|going|get|directions?|drive|walk|uber|taxi|cab)\b.*?\bto (?!go|get|take)(?:the )?(.+)$/i))) {
    var mode = /uber|taxi|cab/i.test(x) ? 'uber' : /drive|driving/i.test(x) ? 'driving' : /walk/i.test(x) ? 'walking' : /bus|train|subway|transit/i.test(x) ? 'transit' : null;
    return go(/^(?:my )?(?:home|house)$/i.test(m[1]) ? '屋企' : m[1].replace(/ by (?:bus|train|subway|car|uber|taxi)$/i, ''), mode, null, ctx);
  }
  if (busOnly(x) && x.length > 3) return buses(x, ctx);
  if (/recipe|^(?:please |can you )?(?:search|look up|find|google)\b/i.test(x) && searchWords(x)) return webSearch('上網搵 ' + searchWords(x));
  return null;
}

// ---------- her medicine ----------
function medicines(s, ctx) {
  var list = (ctx.alarms || []).filter(function (a) { return a.label && has(a.label, '藥'); });
  if (!list.length || /加/.test(s)) return reply((list.length ? '' : '而家未有食藥提醒。') + '每日幾點提你食藥呢?', 'What time every day should he remind you to take medicine?', { pending: { kind: 'alarmTime', text: '每日提我食藥' } });
  var w = listWords(list, ctx);
  return reply('你嘅食藥時間:' + w[0] + '。', 'Medicine times: ' + w[1] + '.', { buttons: [{ label: '＋ 加一個', text: '加食藥提醒' }] });
}

// Only when the app has its own medicine screens (ctx.meds). Reminders are notifications with took it / later / skip.
var MED_WORD = /藥|丸|膠囊|維他命|維生素|鈣片|魚油|medicine|vitamin/i;
var MED_NOTES = [
  [/(?:飯後|食完飯|吃完飯|食飽|with food|after (?:food|meals?))(?:[食吃])?/ig, '饭后吃'], [/(?:空腹|空肚|飯前|empty stomach)(?:[食吃])?/ig, '空腹吃'],
  [/(?:要)?(?:飲多啲水|多飲水|多喝水|飲多杯水)/g, '多喝水'], [/(?:唔好|不要|唔可以|不能|唔要)(?:飲|喝)酒|no alcohol/ig, '不要喝酒'], [/(?:唔好|不要|唔可以|不能|唔要)[食吃]?西柚(?:汁)?|no grapefruit/ig, '不要吃西柚']
];
function medAct(open, say, en, draft) { return reply(say, en, { action: { type: 'med', open: open, draft: draft || null } }); }
// Medicines often have English names, so whole English sentences work here too.
var MED_EN = '(?:medicines?|medications?|meds?|pills?|tablets?|vitamins?|supplements?)';
function medEnglish(text) {
  if (!/[A-Za-z]/.test(text)) return text;
  var WK = { mon: '一', tue: '二', wed: '三', thu: '四', fri: '五', sat: '六', sun: '日' }, days = '', x = ' ' + text + ' ';
  x = x.replace(/\b(?:on |every )weekdays?\b/ig, function () { days = '一至五'; return ' '; })
    .replace(/\b(?:(?:every|each|on) )?(?:mon|tues?|wednes|thurs?|fri|satur|sun)days?\b(?:\s*(?:,|and|&)\s*(?=(?:mon|tues|wednes|thurs|fri|satur|sun)day))?/ig, function (a) { days += WK[a.match(/mon|tue|wed|thu|fri|sat|sun/i)[0].toLowerCase()]; return ' '; })
    .replace(/\bonce (?:a day|daily|every day)\b/ig, ' 每日一次 ').replace(/\b(?:twice|two times|2 times) (?:a day|daily|every day)\b/ig, ' 每日兩次 ').replace(/\b(?:three|3) times (?:a day|daily|every day)\b/ig, ' 每日三次 ')
    .replace(/\b(?:every|each|in the) morning(?: at)? (\d{1,2}(?::\d{2})?)(?!\d| ?mg| ?[ap]\.?m)/ig, ' $1 am ').replace(/\b(?:every|each) (?:night|evening)(?: at)? (\d{1,2}(?::\d{2})?)(?!\d| ?mg| ?[ap]\.?m)/ig, ' $1 pm ')
    .replace(/\b(?:at )?(\d{1,2}(?::\d{2})?) in the morning\b/ig, ' $1 am ').replace(/\b(?:at )?(\d{1,2}(?::\d{2})?) (?:at night|in the evening|in the afternoon)\b/ig, ' $1 pm ')
    .replace(/\b(?:at )?noon\b/ig, ' 12:00 pm ').replace(/\bat (\d{1,2})(?![\d:]| ?mg| ?[ap]\.?m)/ig, ' $1:00 ')
    .replace(/\b(?:every ?day|daily|each day)\b/ig, ' 每日 ')
    .replace(/\b(?:please|can you|could you|i want to|i need to|help me)\b/ig, ' ')
    .replace(/\b(?:add|set up|create|new)\b(?:\s+(?:an?|my|the|new|another))*(?:\s+(?:medicines?|medications?|meds?|pills?|tablets?|reminders?)\b)?(?:\s+(?:for|called|named)\b)?/ig, ' ')
    .replace(/\bremind me(?: to)?(?: (?:take|have))?\b|\b(?:take|taking)\b/ig, ' ')
    .replace(/(^|\s)(?:(?:my|the|some|an?) )?(?:medicines?|medications?|meds?|pills?|tablets?)(?=\s|$)/ig, ' ').replace(/(^|\s)(?:at|the|an?|for|my|called)(?=\s*(?:$|[一-鿿\d]))/ig, ' ');
  return ((days ? '逢星期' + days + ' ' : '') + x.replace(/\band\b|&/ig, ' ／ ')).replace(/\s+/g, ' ').trim();
}
function emptyDraft() { return { meds: [{ name: '', notes: [], other: '' }], times: [480], days: [0, 1, 2, 3, 4, 5, 6] }; }
function medicineTalk(text, s, ctx) {
  var raw = String(text || '').replace(/[，。？！,.?!\s]+/g, ' ').trim();
  if (/記低|寫低|清單|買|記下|\bbuy\b/i.test(s) || /鬧鐘/.test(s) || /\bto (?:my |the )?(?:shopping |to-?do )?list\b/i.test(raw)) return null;
  if (/[食吃](?:咗|了|過).{0,3}藥?.{0,3}(?:未|冇|沒有|嗎)(?:呀|啊)?$|有冇[食吃].*藥|(?:did|have) i (?:take|taken)/i.test(raw)) return medStatus(ctx);
  if (/(?:記錄|紀錄|過去|七日|七天|7 ?日|7 ?天).{0,6}藥|藥.{0,6}(?:記錄|紀錄)|medicine (?:log|record)/i.test(raw)) return medAct('log', '呢度係過去七日嘅食藥記錄。', 'The last 7 days.');
  if (/^(?:我)?(?:已經)?[食吃](?:咗|了)(?:藥)?(?:喇|啦|了)?$|^(?:i )?took (?:it|(?:my |the )?(?:medicines?|medications?|meds?|pills?|vitamins?))$/i.test(raw)) return medAct('took', '好。', 'Took it.');
  var when = findDay(s), often = !!when.weekdays || /[一二兩三]次|\b(?:every|daily|each|twice|times a day)\b/i.test(raw), once = !often && (Object.keys(when).length > 0 || !!findDelay(s) || /\b(?:today|tonight|tomorrow)\b/i.test(raw));
  var named = !once && (new RegExp('\\b(?:add|new|set up|create)\\b.*\\b' + MED_EN + '\\b|\\bremind me to (?:take|have)\\b', 'i').test(raw) || /^(?:幫我|唔該|我要|我想)*(?:加|新增|設)(?:多)?(?:一?[隻種個])?\s*(?:藥\s*)?(?:[A-Za-z]|維他命|維生素|鈣片|魚油)/.test(raw) ||
    /(?:提我|提醒我?|我要|記得)[食吃]\s*(?:[A-Za-z]|維他命|維生素|鈣片|魚油)/.test(raw) || /^(?:vitamin|multivitamin|fish oil|calcium|aspirin|tylenol|lipitor|metformin|維他命|維生素|鈣片|魚油)[\sA-Za-z0-9]*$/i.test(raw));
  if (named && !/加落|加入/.test(raw)) {
    var e = fillMed(raw, emptyDraft(), ctx.dialect === 'mandarin', ctx.now);
    return e.heard ? medAct('edit', e.say, e.en, e.draft) : medAct('edit', '講藥名,同幾點食。或者打字都得。', 'Say the name and the times, or type them.', emptyDraft());
  }
  if (MED_WORD.test(raw) && (/(?:加|新|set).{0,4}藥|[食吃]藥提醒|藥.{0,3}提醒|add.*medicine/i.test(raw) || (often && /提我|提醒|記得|食|吃|remind|叫我/i.test(raw)))) {
    var f = fillMed(raw, emptyDraft(), ctx.dialect === 'mandarin', ctx.now);
    return f.heard ? medAct('edit', f.say, f.en, f.draft) : medAct('edit', '講藥名,同幾點食。或者打字都得。', 'Say the name and the times, or type them.', emptyDraft());
  }
  if (/^(?:我嘅|我的|我)?(?:食|吃)?藥$|(?:要|今日|今天)[食吃](?:咩|乜嘢|什麼)藥|(?:咩|什麼)藥要[食吃]|幾點[食吃]藥|[食吃]藥時間|^(?:(?:show|see|open) )?(?:me )?(?:my )?(?:medicines?|medications?|meds|pills)$/i.test(raw)) return medAct('list', '呢度係你嘅藥。', 'Her medicines.');
  return null;
}
// He only knows what she told him, so he never says it's fine to take more.
function medStatus(ctx) {
  var list = ctx.doses || [], open = false;
  if (!list.length) return medAct('list', '今日冇要食嘅藥。', 'No medicine reminders for today.');
  var say = list.map(function (d) {
    var t = sayTime(Math.floor(d.min / 60), d.min % 60), out = [];
    if (d.took.length) out.push(d.took.join('、') + '食咗喇');
    if (d.skipped.length) out.push(d.skipped.join('、') + '跳過咗');
    if (d.left.length) { open = true; out.push(d.left.join('、') + '仲未記錄'); }
    return t + ',' + out.join(',') + '。';
  }).join('');
  return medAct('list', say + (open ? '唔肯定就問下屋企人先,唔好食多咗。' : ''), list.map(function (d) { return enTime(Math.floor(d.min / 60), d.min % 60) + ': ' + (d.left.length ? 'not recorded' : d.took.length ? 'taken' : 'skipped'); }).join('; ') + '.');
}
// A name, times, days and notes, in any order. Saying more corrects or adds to the draft.
function fillMed(text, draft, mandarin, now) {
  MED_NOTES.forEach(function (n) { if (/[a-z]/i.test(n[0].source)) text = String(text || '').replace(n[0], ' ' + n[1].replace('饭后吃', '飯後食').replace('空腹吃', '空腹食').replace('不要喝酒', '唔好飲酒').replace('不要吃', '唔好食') + ' '); });
  var d = JSON.parse(JSON.stringify(draft)), rest = medEnglish(String(text || '')).replace(/[，。？！、,.?!]/g, ' '), more = /仲有|加埋|同埋|還有|另外|\balso\b/i.test(rest), notes = [];
  MED_NOTES.forEach(function (n) { var after = rest.replace(n[0], ' '); if (after !== rest) { notes.push(n[1]); rest = after; } });
  rest = rest.replace(/仲有|加埋|同埋(?=\s*$)|還有|另外|\balso\b/ig, ' ').replace(/提醒我|提我|提醒|記得|叫我|幫我|我要|我想|要[食吃]|設|加(?:一種|隻)?藥|新藥|食藥|吃藥|\b(?:remind me to|take|add|medicine)\b/ig, ' ');
  var count = rest.match(/(?:每日|一日|每天|一天|日日)?\s*([一二兩三123])\s*次/), weekly = /星期|禮拜|[周週][一二三四五六日]/.test(rest);
  var plain = clean(fromEnglish(fromMandarin(rest.replace(/([一二兩三123])\s*次/g, ' ')))).replace(/每日|日日|一日/g, ' ').replace(/(?:每|逢)?個?(星期|禮拜)/g, '逢$1');
  var plan = buildAlarms((weekly ? '' : '每日 ') + plain, now, ''), timed = findTimes(plain).length > 0;
  if (plan.ask) plan = buildAlarms((weekly ? '' : '每日 ') + plain, now, '', 'am');
  if (!more) {
    var days = findDay((weekly ? '' : '每日 ') + plain).weekdays;
    if (timed && plan.alarms.length && plan.alarms[0].weekdays) { d.times = plan.alarms.map(function (a) { return a.hour * 60 + a.minute; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, c) { return a - c; }).slice(0, 4); }
    else if (count) d.times = [[480], [480, 1200], [480, 780, 1200]][/[一1]/.test(count[1]) ? 0 : /[二兩2]/.test(count[1]) ? 1 : 2];
    if (days && (weekly || timed)) d.days = days;
  }
  rest = rest.replace(/(^|\s)加(?:多)?(?=\s|$|維|鈣|魚|[A-Za-z])/g, ' ');
  var names = fold(rest).replace(/(?:每|逢)?(?:个)?(?:星期|礼拜|[周週])[一二三四五六日天至到、]+/g, ' ').replace(/每日|每天|日日|一日|一天|每晚|每朝|[一二两三123]\s*次|朝早|早上|早晨|上昼|上午|下昼|下午|晏昼|中午|夜晚|晚上|今晚|听朝|凌晨|睡觉前|瞓觉前|every day|daily|morning|evening|night|\bat\b|\band\b/ig, ' ')
    .replace(/(?:\d{1,2}(?::\d{2})?\s*[ap]\.?m\.?|\d{1,2}:\d{2}|[\d一二两三四五六七八九十]+点(?:半|正|钟|[一二三四五六七八九十]+分?)?)/ig, ' ').replace(/[食吃]/g, ' ').replace(/(^|\s)(?:同|和|跟)(?=\s|$)/g, ' ／ ').replace(/(^|\s)(?:药|逢)(?=\s|$)/g, ' ')
    .replace(/([一-鿿]) +([A-Za-z]\d{0,2})(?![A-Za-z])/g, '$1_$2').replace(/([A-Za-z0-9.-]) +(?=[A-Za-z0-9])/g, '$1_').split(/\s+|同|和|／/).map(function (x) { return x.replace(/_/g, ' ').replace(/^(?:粒|颗|[一二两三]粒|[一二两三]颗)|(?:[一二两三]?[粒颗])$/g, '').trim(); })
    .filter(function (x) { return x && !/^[呀嗯啊呃哦吖]+$/.test(x) && !/^(?:要|嘅|的|呀|啦|喇|改|改做|改成|系|係|唔系|唔係|做|药|我|在|喺)$/.test(x); });
  names = names.map(function (x) { return /^[A-Za-z0-9 .-]+$/.test(x) ? x.replace(/(^| )([a-z])(?!(?:g|cg|l)\b)/g, function (a, sp, c) { return sp + c.toUpperCase(); }) : x; });      // "vitamin d" -> "Vitamin D"
  if (names.length) {
    var made = names.map(function (x) { return { name: x, notes: [], other: '' }; });
    if (more) d.meds = d.meds.filter(function (m) { return m.name; }).concat(made); else if (made.length === 1 && d.meds.length) d.meds[0].name = made[0].name; else d.meds = made;
  }
  (names.length && !more ? d.meds : d.meds.slice(-1)).forEach(function (m) { notes.forEach(function (n) { if (m.notes.indexOf(n) < 0) m.notes.push(n); }); });
  if (!(names.length || notes.length || timed || count || weekly)) return { heard: false, draft: draft, say: '我聽唔清楚。講藥名,同幾點食。', en: 'Did not catch a name, a time or a note.' };
  var days2 = d.days.length === 7 ? '每日' : '星期' + d.days.map(function (x) { return WEEK[x]; }).join('、');
  var said = function (x) { return mandarin ? x : x.replace('不要喝', '唔好飲').replace('不要吃', '唔好食').replace('多喝水', '飲多啲水').replace('饭后', '飯後').replace(/吃/g, '食'); };
  return { heard: true, draft: d, say: d.meds.map(function (m) { return (m.name || '未有藥名') + (m.notes.length ? ',' + said(m.notes.join(',')) : ''); }).join('。') + '。' + days2 + ',' + d.times.map(function (t) { return sayTime(Math.floor(t / 60), t % 60); }).join(',') + '。啱就撳保存。',
    en: d.meds.map(function (m) { return m.name || '(no name yet)'; }).join(' + ') + ', ' + d.times.map(function (t) { return enTime(Math.floor(t / 60), t % 60); }).join(' and ') + '. Press Save if that is right.' };
}
// Swift calls this while the medicine form is open. q: { text, draft, mandarin, now }
function fillMedJSON(json) {
  var q = JSON.parse(json), bare = String(q.text).replace(/[，。！,.!\s]/g, '');
  if (bare.length < 6 && /^(?:啱|係|好|保存|存低|對|對的|是|ok|save|yes)/i.test(bare)) return JSON.stringify({ save: true });
  var f = fillMed(q.text, q.draft, q.mandarin, q.now), say = punctuate(f.say);
  return JSON.stringify({ save: false, heard: f.heard, draft: f.draft, say: q.mandarin ? toMandarin(say) : say, show: toMandarin(say), en: f.en });
}

// ---------- answers to a question the app just asked ----------

var YES = /^(?:啱呀?|啱喇|啱啦|啱嘅|係呀?|係啊|係嘅|係喇|好呀?|好啊|好啦|好喇|好|得呀?|得喇|得啦|冇問題|無問題|就咁|冇錯|無錯|對|ok|okay|yes|正確|可以|嗯|啱 ?啱)+$/i;
var NO = /^(?:唔啱|唔係|唔好|唔使|唔要|錯|錯咗|錯喇|唔得|不對|不是|不|no|取消|算|算喇|算啦|冇嘢|冇事)(?:呀|啊|喇|啦)?/i;

function answer(s, ctx) {
  var p = ctx.pending, bare = s.replace(/\s/g, '');
  var quit = /^(?:算|算喇|算啦|算數|取消|唔使喇?|唔使啦|唔要喇?|冇嘢|冇事|停)$/.test(bare);
  if (p.kind === 'confirm') {
    if (YES.test(bare)) return reply(p.done, p.doneEn, { action: p.action, buttons: p.action.type === 'setAlarms' ? ALARM_SET : [] });
    var fix = p.action.type === 'setAlarms' && findTimes(s).length && !intent(s);   // "係八點" on its own
    if (NO.test(bare) || fix) {
      var rest = s.replace(NO, '').replace(/^(?:係|要|我要|應該係)/, '').trim();
      // "唔啱,係八點" -> redo with the new time
      if (p.action.type === 'setAlarms' && findTimes(rest).length) {
        var old = p.action.alarms[0], extra = findDay(rest), prefix = '';
        if (old.weekdays && !Object.keys(extra).length) prefix = old.weekdays.length === 7 ? '每日' : '逢星期' + old.weekdays.map(function (i) { return WEEK[i]; }).join('、') + ' ';
        else if (old.at && !Object.keys(extra).length) { var dd = new Date(old.at); prefix = (dd.getMonth() + 1) + '月' + dd.getDate() + '號 '; }
        if (!findTimes(rest)[0].kind) prefix += clockOf(old)[0] >= 12 ? '下晝' : '朝早';
        var r = setAlarms(prefix + rest + '提我' + (old.label || ''), ctx);
        if (r.pending && r.pending.action && p.action.replace) r.pending.action.replace = p.action.replace;
        return r;
      }
      return reply('好,冇改到任何嘢。你可以撳個掣再講過。', 'OK, nothing was changed. Press the button to try again.');
    }
    return null;
  }
  if (quit) return reply('好,算喇。', 'OK, never mind.');
  switch (p.kind) {
    case 'alarmTime': return findTimes(s).length || findDelay(s) ? setAlarms(s + ' ' + p.text, ctx) : null;
    case 'editTime':
      var a = (ctx.alarms || []).filter(function (x) { return x.id === p.id; });
      return a.length && findTimes(s).length ? editAlarm('改做' + s, ctx, a) : null;
    case 'ampm':
      var k = findPeriod(s);
      if (!k && /早|朝/.test(s)) k = 'am';
      if (!k && /夜|晚/.test(s)) k = 'eve';
      return k ? setAlarms(p.text, ctx, k === 'eve' ? 'pm' : k) : null;
    case 'pick':
      var hit = matchAlarms(s, ctx);
      if (/全部|所有/.test(s) && p.then === 'cancel') return cancelAlarms(s, ctx);
      if (!hit || !hit.length) return null;
      return p.then === 'cancel' ? cancelAlarms(p.text, ctx, hit) : editAlarm(p.text, ctx, hit);
    case 'task': return addTask('記低' + s, ctx);
    case 'delete':
      var del = (ctx.tasks || []).filter(function (x) { return fold(x.title) === fold(s) || (bare && has(x.title, bare)); });
      return del.length === 1 ? deleteTask('刪除' + del[0].title, ctx) : null;
    case 'done':
      var t = (ctx.tasks || []).filter(function (x) { return fold(x.title) === fold(s) || (bare && has(x.title, bare)); });
      return t.length === 1 ? markDone(t[0]) : null;
    case 'mode':
      var m = findMode(s) || (/車/.test(s) ? 'transit' : null);
      return m ? go(p.dest, m, p.origin, ctx) : null;
    case 'dest': if (/附近/.test(s) && BUS.test(s)) return buses(s, ctx); return intent(s) && !/去|返/.test(s) ? null : (/去|返/.test(s) ? directions(s, ctx) : go(tidyPlace(s), findMode(s) || p.mode, null, ctx));
    case 'near': return nearby(s);
    case 'web': return webSearch(s);
    case 'youtube': return youTube(s);
    case 'again':
      var plain = function (x) { return fold(clean(fromEnglish(fromMandarin(x)))).replace(/ /g, '').toLowerCase(); }, want = plain(s);
      var same = (ctx.recents || []).slice(0, 4).filter(function (r) {
        var title = plain(r.title);
        return title === want || (want.length > 1 && title.indexOf(want) >= 0);
      });
      return same.length === 1 ? openAgain(same[0]) : null;
    case 'steps':
      var h = (ctx.howtos || []).filter(function (x) { return x.id === p.id; })[0];
      if (!h) return null;
      if (/下一步|跟住|然後|繼續|好|得|做咗|之後/.test(s)) return p.i + 1 < h.steps.length ? step(h, p.i + 1) : reply('做完喇,叻呀!', 'All steps finished.');
      if (/再講|再嚟|聽唔到|重複|咩話|多次/.test(s)) return step(h, p.i);
      if (/上一步|之前/.test(s)) return step(h, Math.max(0, p.i - 1));
      if (/搞掂|完|得喇/.test(s)) return reply('叻呀!', 'Well done.');
      return null;
  }
  return null;
}

// ---------- what kind of request is this? ----------

function intent(s) {
  if (URGENT.test(s) && !/提我|提醒|記低|買/.test(s)) return 'sos';
  if (SCAM.test(s) && !/提我|提醒/.test(s)) return 'scam';
  if (appNamed(s)) return 'openApp';
  if (/^(?:我嘅|我)?(?:食)?藥$|加食藥提醒|(?:要|今日)食咩藥|咩藥要食|食咗藥未|幾點食藥|食藥(?:提醒|時間)/.test(s)) return 'medicines';
  if (/^(?:再嚟(?:一次|多次|過)?|(?:頭先|上次|啱啱)(?:嗰個|嗰度)?)(?:呀|啦)?$/.test(s)) return 'again';
  var alarm = /鬧鐘|鬧鈴|alarm/i.test(s), timed = findTimes(s).length > 0, delay = !!findDelay(s);
  if (/你識做咩|可以做咩|點樣用你|點用你|有咩功能|幫手教|救命/.test(s)) return /救命/.test(s) ? 'sos' : 'help';
  if (/記低|寫低|加落清單|加入清單|加落.*清單/.test(s)) return 'addTask';
  if (/(?:改做|改到|改成|改為|改去|改)/.test(s) && (alarm || timed)) return 'editAlarm';
  if (alarm && /取消|刪|唔要|唔使|熄|閂|剷/.test(s)) return 'cancelAlarm';
  if (alarm && /有咩|有冇|幾多個|邊幾個|睇|讀|幾點(?:響|嘅)|咩/.test(s) && !timed) return 'listAlarms';
  if (alarm) return 'setAlarm';
  if (/清單|要做咩|有咩要做|有咩做|有咩嘢要做|咩事要做|記低咗咩/.test(s) && !/剔|刪|搞掂|做完/.test(s)) return 'listTasks';
  if (/清單/.test(s) && /讀|睇|開/.test(s)) return 'listTasks';
  if (/搞掂|做完|剔走|剔咗|[做買食交洗寄打]咗/.test(s)) return 'finishTask';
  if (/計時|倒數|timer/i.test(s) || (delay && /叫|提|響|通知/.test(s))) return 'setAlarm';
  if (/叫醒|起身|起床/.test(s) && (timed || /叫/.test(s))) return 'setAlarm';
  if (/提我|提醒|叫我|記得/.test(s)) return timed || (/[食吃]藥/.test(s)) ? 'setAlarm' : 'addTask';
  if (WEATHER.test(s)) return 'weather';
  if (/youtube/i.test(s)) return 'howTo';
  if (busOnly(s)) return 'buses';
  if (/而家幾點|幾點鐘|幾點呀|幾多點|^幾點$|今日幾號|幾月幾號|星期幾|禮拜幾/.test(s) && !/去|搭|巴士|開門/.test(s)) return 'time';
  if (/附近|邊度有|最近嘅|最近有/.test(s) || GAS.test(s)) return 'nearby';
  if (/^(?:幫我|唔該|你|我想)*(?:搜尋|搜索|搜|查一下|查下|查)(?!.*(?:去|路線))|食譜|做法|煮法|recipe/i.test(s) && !/點樣|youtube/i.test(s)) return 'webSearch';
  if (/上網|google|谷歌|(?:要|用|有)咩材料|咩材料|嘅材料/i.test(s)) return 'webSearch';
  if (LOST.test(s)) return 'lost';
  if (/教我(?:啲)?咩|有咩(?:你)?(?:識)?教|有咩教學|有咩說明|識教咩|教咩嘢/.test(s)) return 'listHowTos';
  if (RIDE.test(s)) return 'go';
  if (/點樣去|點去|帶我去|想去|要去|導航|(?:返|番|回)(?:屋企|家)|(?:巴士|地鐵|火車|搭車|坐車|揸車|開車|行路|走路|步行|公車)去|(?:由|從).+(?:去|到)|^去/.test(s)) return 'go';
  if (/(?:幾點|幾時).{0,3}(?:開門|閂門|關門|收工|開檔)/.test(s)) return 'webSearch';
  if (/點樣|點整|點煮|點用|點開|點搞|點做|點洗|點換|點較|教我|教下|點先|係咩|咩意思|點解|youtube|搵片|睇片/i.test(s) || /.+點(?:用|開|整|煮|搞)/.test(s)) return 'howTo';
  if (/地址/.test(s) || /搭.+去|坐.+去/.test(s)) return 'go';
  return null;
}

function help(en) {
  return reply('你可以話:聽朝七點叫我起身。或者:記低買牛奶。或者:搭 bus 去唐人街。或者:點樣用吸塵機。',
    en || 'Examples: wake me at 7 tomorrow; write down buy milk; take the bus to Chinatown; how do I use the vacuum.');
}

function think(text, ctx) {
  var r = decide(text, ctx), p = ctx.pending;
  // Missed her answer? Ask the same question again rather than dropping it.
  if (r.lost && p && p.again) return reply('我聽唔清楚。' + p.again.say, 'Did not catch that. ' + p.again.en, { pending: p, buttons: p.again.buttons, lost: true });
  if (r.pending) r.pending.again = { say: r.say, en: r.en, buttons: r.buttons };
  return r;
}

// ---------- sums ----------
// "八十四加二十", "84 蚊俾 20% 貼士", "一百二十蚊八折", "96 蚊三個人分". Only when the whole sentence is a sum.
function plainNumber(x) {
  if (/^\d+(?:\.\d+)?$/.test(x)) return +x;
  var D = { 零: 0, 〇: 0, 一: 1, 二: 2, 兩: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }, U = { 十: 10, 百: 100, 千: 1000 };
  var p = x.split(/[點点]/), total = 0, part = 0, digit = null, last = 1, i, c;
  for (i = 0; i < p[0].length; i++) {
    c = p[0][i];
    if (c in D) { digit = digit != null && !/[十百千萬万零〇]/.test(p[0][i - 1]) ? digit * 10 + D[c] : D[c]; if (!D[c]) last = 10; }
    else if (c in U) { part += (digit == null ? 1 : digit) * U[c]; digit = null; last = U[c]; }
    else { total = (total + part + (digit || 0)) * 10000; part = 0; digit = null; last = 10000; }
  }
  // 一百二 is 120, but 一百零二 is 102
  total += part + (digit || 0) * (last >= 100 && digit != null && !/[零〇]/.test(p[0]) ? last / 10 : 1);
  if (p[1]) total += +('0.' + p[1].split('').map(function (q) { return D[q]; }).join(''));
  return total;
}
function tidyNumber(n) { return String(Math.round(n * 100) / 100); }
function sum(text) {
  var NUM = '(\\d+(?:\\.\\d+)?|[零〇一二兩两三四五六七八九十百千萬万]+(?:[點点][零〇一二三四五六七八九]+)?)', UNIT = '(?:蚊|元|塊錢|塊|块钱|块|dollars?|bucks?)?';
  var s = String(text || '').toLowerCase().replace(/[，,](?=\d{3})/g, '').replace(/[\s，,。？?！!$＄]/g, '').replace(/^(?:都都|幫我|帮我|請|请|唔該|計下|計計|計一下|算一下|算算|計|计下|计|算)+/, '').replace(/(?:即係|等於|等于|係|是|=|總共|一共|總共係|有)*(?:幾多錢?|几多钱?|多少錢?|多少钱?)?(?:呀|啊|呢)?$/, '');
  var m, a, b, r;
  var pct = function (x) { return /^[\d.]+[%％]$/.test(x) ? parseFloat(x) : plainNumber(x.replace(/^百分之/, '').replace(/[%％]$/, '')); }, PCT = '(百分之[零一二兩两三四五六七八九十]+|百分之[\\d.]+|[\\d.]+[%％])';
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:加|俾|畀|給|给|有|要俾)?' + PCT + '(?:嘅|的)?(?:貼士|贴士|小費|小费|tips?)$')))) {
    a = plainNumber(m[1]); r = a * pct(m[2]) / 100;
    return reply('貼士係 ' + tidyNumber(r) + ',一共 ' + tidyNumber(a + r) + '。', 'Tip ' + tidyNumber(r) + ', total ' + tidyNumber(a + r) + '.');
  }
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:嘅|的)' + PCT + '$')))) { a = plainNumber(m[1]); r = a * pct(m[2]) / 100; return reply(tidyNumber(a) + ' 嘅 ' + pct(m[2]) + '% 係 ' + tidyNumber(r) + '。', pct(m[2]) + '% of ' + tidyNumber(a) + ' = ' + tidyNumber(r) + '.'); }
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:打)?([一二三四五六七八九]{1,2}|\\d{1,2})折$')))) {
    b = /^\d+$/.test(m[2]) ? m[2] : m[2].split('').map(function (q) { return plainNumber(q); }).join(''); a = plainNumber(m[1]); r = a * +('0.' + b);
    return reply('打完折係 ' + tidyNumber(r) + ',慳咗 ' + tidyNumber(a - r) + '。', 'After the discount: ' + tidyNumber(r) + '. Saves ' + tidyNumber(a - r) + '.');
  }
  if ((m = s.match(new RegExp('^' + NUM + UNIT + '(?:分俾|分給|分给)?' + NUM + '(?:個|个)?人(?:分|夾|平分)?(?:每人|一個人|一个人)?$')))) {
    a = plainNumber(m[1]); b = plainNumber(m[2]); if (!b) return null;
    return reply('每人 ' + tidyNumber(a / b) + '。', tidyNumber(a) + ' split ' + b + ' ways = ' + tidyNumber(a / b) + ' each.');
  }
  var OP = '(加埋|加|減|减|乘以|乘|除以|除|\\+|-|−|×|x|\\*|÷|/)';
  if (!new RegExp('^' + NUM + UNIT + '(?:' + OP + NUM + UNIT + ')+$').test(s)) return null;
  var t = s.match(new RegExp(NUM + '|' + OP, 'g')).map(function (q) {
    return { 加埋: '+', 加: '+', 減: '-', 减: '-', '−': '-', 乘以: '×', 乘: '×', x: '×', '*': '×', 除以: '÷', 除: '÷', '/': '÷' }[q] || (/^[+\-×÷]$/.test(q) ? q : plainNumber(q));
  }), shown = t.map(function (q) { return typeof q === 'number' ? tidyNumber(q) : q; }).join(' '), i;
  for (i = 1; i < t.length; i += 2) if (t[i] === '×' || t[i] === '÷') {
    if (t[i] === '÷' && !t[i + 1]) return reply('唔可以除以零。', 'Cannot divide by zero.');
    t.splice(i - 1, 3, t[i] === '×' ? t[i - 1] * t[i + 1] : t[i - 1] / t[i + 1]); i -= 2;
  }
  r = t[0]; for (i = 1; i < t.length; i += 2) r = t[i] === '+' ? r + t[i + 1] : r - t[i + 1];
  var words = shown.replace(/\+/g, '加').replace(/ - /g, ' 減 ').replace(/×/g, '乘').replace(/÷/g, '除以');
  return reply(words + ' 等於 ' + tidyNumber(r) + '。', shown + ' = ' + tidyNumber(r));
}

function decide(text, ctx) {
  var total = sum(text);
  if (total) return total;
  if (/計數機|计数机|計算機|计算器|計算器|calculator|幫我計數|我想計數/i.test(text)) return reply('唔使開。講條數俾我聽就得,例如八十四加二十。', 'No need to open it. Just tell me the sum, like 84 plus 20.');
  if (/(?:clock|鬧鐘|闹钟|時鐘) ?(?:app|程式|應用)|^(?:打開|開|open)(?: the)? ?clock$/i.test(String(text || '').replace(/[。.!?？！\s]+$/, ''))) return reply('好,開 Clock。', 'Opening the Clock app.', { action: { type: 'openClock' } });
  if (/^開地圖搵巴士站$/.test(text)) return buses('附近巴士站', {});          // the map button under the nearby buses
  if (/(?:打開|開|open)(?:個|返|下| the)? ?(?:天氣|weather) ?(?:app|程式|應用)?$|(?:天氣|weather) ?app/i.test(String(text || '').replace(/[。.!?？！\s]+$/, ''))) {
    return reply('好,開 Weather。', 'Opening the Weather app.', { action: { type: 'open', url: 'weather://' } });
  }
  var s = clean(fromEnglish(fromMandarin(text)));
  if (!s) return reply('我聽唔到,再撳個掣講多次。', 'Heard nothing. Press the button and try again.', { pending: ctx.pending || null });
  // A how-to's own steps win while she is in the middle of one.
  if (ctx.pending) { var a = answer(s, ctx); if (a) return a; }
  if (ctx.meds) { var med = medicineTalk(text, s, ctx); if (med) return med; }
  var clock = otherTime(text, ctx);
  if (clock) return clock;
  var english = inEnglish(text, ctx);
  if (english) return english;
  var named = (ctx.howtos || []).some(function (h) { return [h.title].concat(h.keywords || []).some(function (k) { return k && has(s, k); }); });
  var kind = intent(s);
  if (/刪|移除|取消|攞走|唔要/.test(s) && !/鬧鐘|鬧鈴/.test(s) && kind !== 'sos' && kind !== 'scam' && kind !== 'addTask') { var gone = deleteTask(s, ctx); if (gone) return gone; }
  switch (kind) {
    case 'sos': return reply('如果有危險,即刻打九一一!', 'If this is an emergency, call 911 now.', { buttons: [], action: null });
    case 'help': return help();
    case 'addTask': return addTask(s, ctx);
    case 'editAlarm': return editAlarm(s, ctx);
    case 'cancelAlarm': return cancelAlarms(s, ctx);
    case 'listAlarms':
      var l = ctx.alarms || [];
      if (!l.length) return reply('你而家冇較到鬧鐘。', 'There are no alarms set in this app.');
      var w = listWords(l, ctx);
      return reply('你有' + countWord(l.length) + '個鬧鐘:' + w[0] + '。', l.length + ' alarm(s): ' + w[1] + '.');
    case 'setAlarm': return setAlarms(s, ctx);
    case 'listTasks': return listTasks(ctx);
    case 'finishTask': return finishTask(s, ctx);
    case 'time':
      var d = new Date(ctx.now);
      return reply('今日係' + zh(d.getMonth() + 1) + '月' + zh(d.getDate()) + '號,星期' + WEEK[d.getDay()] + ',而家' + sayTime(d.getHours(), d.getMinutes()) + '。',
        'It is ' + WEEK_EN[d.getDay()] + ', ' + enTime(d.getHours(), d.getMinutes()) + '.');
    case 'weather': return weather(s, ctx);
    case 'buses': return buses(s, ctx);
    case 'medicines': return medicines(s, ctx);
    case 'nearby': return nearby(s);
    case 'again': return again(ctx);
    case 'openApp': return openApp(s);
    case 'webSearch': return webSearch(s);
    case 'scam': return reply('小心,可能係呃人!唔好過錢,唔好講密碼。收線先,再問屋企人。', 'Careful, this may be a scam. Send no money and share no passwords. Hang up and ask family.');
    case 'lost': var home = go('屋企', null, null, ctx); home.say = punctuate('唔使驚。') + home.say; home.en = 'Don\'t worry. ' + home.en; return home;
    case 'go': return directions(s, ctx);
    case 'howTo': return /點解|為咩/.test(s) ? webSearch(s) : /youtube/i.test(text) && !named ? youTube(text) : howTo(s, ctx);
    case 'listHowTos': return listHowTos(ctx);
  }
  if (named) return howTo(s, ctx);
  var r = help('Not understood: "' + s + '". Read out some examples.');
  r.say = punctuate('唔好意思,我唔明。') + r.say;
  // A general question: look it up. Anything else: say so, and offer to look it up.
  if (/點解|幾點|幾時|幾多|幾錢|邊個|邊位|邊間|邊度|係咩|咩係|有咩|點算|為咩|多唔多|得唔得|好唔好食/.test(s) && s.length > 3) return webSearch(s);
  r.buttons = [{ label: '🔍 上 Google 搵', text: '上網搵 ' + s }];
  r.lost = true;
  return r;
}

// English for the EN toggle: button names, and the most common alarm labels.
var BUTTON_EN = [['睇鬧鐘', 'See her alarms'], ['Clock app', 'Open Clock'], ['睇清單', 'See the list'], ['附近 bus 站', 'Bus stops nearby'], ['加一個', 'Add one'], ['記低一樣', 'Add to list'], ['唔啱', 'No'], ['啱', 'Yes'], ['朝早', 'Morning'], ['下晝', 'Afternoon or evening'], ['Bus / subway', 'Transit'], ['揸車', 'Drive'], ['行路', 'Walk'], ['上 Google', 'Search Google'], ['Uber', 'Uber'], ['下一步', 'Next step'], ['再講', 'Say it again'], ['搞掂', 'Done']];
var LABEL_EN = [['起身', 'wake up'], ['食藥', 'take medicine'], ['吃藥', 'take medicine'], ['看醫生', 'see the doctor'], ['買菜', 'buy groceries'], ['覆診', 'follow-up visit'], ['睇醫生', 'see the doctor'], ['睇牙', 'dentist'], ['買餸', 'buy groceries'], ['買牛奶', 'buy milk'], ['屋企', 'home'], ['唐人街', 'Chinatown']];
function poseFor(r) {
  var a = r.action || (r.pending && r.pending.action) || {}, p = r.pending || {}, u = String(a.url || '');
  if (r.lost) return 'GoatConfused';
  if (a.type === 'med') return 'GoatMedicine';
  if (/藥/.test((a.alarms || []).map(function (x) { return x.label; }).join('') + (p.text || '')) || /^Medicine times/.test(r.en)) return 'GoatMedicine';
  if (p.kind === 'mode' || p.kind === 'dest' || a.type === 'bus' || /google\.com\/maps|bustime|uber/.test(u)) return 'GoatTravel';
  if (/買|餸|食譜|材料/.test(a.title || '') || /食譜|材料|recipe/i.test(a.recent || '')) return 'GoatShopping';
  if (/Task$/.test(a.type || '') || p.kind === 'task' || p.kind === 'done' || p.kind === 'delete' || /to do:|to-do list/.test(r.en)) return 'GoatNotes';
  return '';
}
function buttonEnglish(b) {
  for (var i = 0; i < BUTTON_EN.length; i++) if (b.label.indexOf(BUTTON_EN[i][0]) >= 0 && b.label.length < 18 && !b.id) return BUTTON_EN[i][1];
  var t = findTimes(b.label)[0];
  return t && b.id ? enTime(t.hour, t.minute) : '';
}

// Swift calls this with plain text in and out.
function thinkJSON(text, ctxJSON) {
  var ctx = JSON.parse(ctxJSON), r = think(text, ctx), mandarin = ctx.dialect === 'mandarin', uk = ctx.english === 'uk';
  LABEL_EN.forEach(function (p) { r.en = r.en.split(p[0]).join(p[1]); });
  r.buttons = (r.buttons || []).map(function (b) {
    var own = b.id && !findTimes(b.label).length;                 // her own to-do title: leave as is
    if (r.pending && r.pending.kind === 'again') return { label: toMandarin(b.label), text: b.text, en: '' };
    return { label: own ? b.label : toMandarin(b.label), text: b.text, en: uk ? british(buttonEnglish(b)) : buttonEnglish(b) };
  });
  // On screen: always standard written Chinese. Out loud: Cantonese, unless the family picked Mandarin.
  r.show = r.written || toMandarin(r.say);
  if (mandarin) r.say = r.show;
  if (uk) r.en = british(r.en);
  r.pose = poseFor(r);
  r.list = /^\d+ to do:|^The to-do list is empty|^\d+ alarm\(s\)/.test(r.en);     // show the list itself, with its buttons
  return JSON.stringify(r);
}
if (typeof module !== 'undefined') module.exports = { think: think, thinkJSON: thinkJSON, weatherJSON: weatherJSON, busJSON: busJSON, nearBusJSON: nearBusJSON, fillMedJSON: fillMedJSON, timeJSON: timeJSON, findTimes: findTimes, findDelay: findDelay, clean: clean };

window.DouDouBrain = { fillMedJSON: fillMedJSON, thinkJSON: thinkJSON, sayTime: sayTime, enTime: enTime, labels: LABEL_EN, hans: toSimplified, hant: toTraditional, mandarin: toMandarin };
})();
