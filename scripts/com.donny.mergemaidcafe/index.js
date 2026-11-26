importJS('RBM-0.0.3');
importJS('donnyLib');
importJS('merge_grid');
// importJS('/storage/emulated/0/Download/Robotmon/scripts/com.donny.mergemaidcafe/lib/donnyLib.js');
// importJS('/sdcard/Download/Robotmon/scripts/com.donny.mergemaidcafe/lib/donnyLib.js');

////COMMAND START/STOP
//runSwitch = 0;

////ROBOTMON DEFAULT SETTING
var config = {
    appName: 'com.donny.mergemaidcafe',
    oriScreenWidth: 720, // source
    oriScreenHeight: 1280,
    oriVirtualButtonHeight: 0,
    oriResizeFactor: 1,
    eventDelay: 50,
    imageThreshold: 1,
    imageQuality: 100,
    resizeFactor: 1, // small -> quickly
    scriptDir: 'scripts/com.donny.mergemaidcafe/images',
    isRunning: false,
	PackangName: '',
	LaunchActivityName: '',
	ggPackageName: 'com.nquihwfk',
	ggLaunchActivityName: 'com.nquihwfk.ActivityMain'
  };
  var rbm = new RBM(config);
  rbm.init();

//==============================功能性function=====================================//

function useReturn(choiceF){          //各項回授點檢查
	if (!config.isRunning) return false;
	//console.log('各項升級限制條件');

	switch (choiceF) {
		case  1: return CheckImageTap( 120,  480, 370,  810, 0.95, 'GG_gamecrush_menu_2.png', 1, 1, 1, 50, 2, 1); return;   // OK
		case  2:
			rbm.keepScreenshotPartial( 440, 10, 570, 70);
			var Img1 = rbm.findImage('speedx2.png', 0.90);        //檢查2倍速圖示
			var Img2 = rbm.findImage('speedx3.png', 0.90);        //檢查3倍速圖示
			rbm.releaseScreenshot();

			if(Img1 != undefined || Img2 != undefined){return true;}
			return false;

		case  3: return CheckImageTap( 600,  780, 710,  870, 0.95, 'Stone_win_ability_06.png', 1, 1, 1, 50, 2, 0); return;   //  OK
		case  4: return CheckImageTap(   5,  730,  55,  775, 0.95, 'main_winItem_attackPower.png', 1, 1, 1, 50, 2, 0); return;   // OK
		case  5: return 
		case  6: return 
		case  7: return
		case  8: return 
		case  9: return 
		case 10: return 
		case 11: return 
		case 12: return 
		case 13: return 
		case 14: return 
		case 15: return 

		case 50: return checkPointColor3(360, 640, 40, '00BEFF', 360, 660, 40, 'FFFFFF', 360, 760, 40, '6D370C'); return;   //看box廣告圖示點 ok
		// case 52: return checkPointColor3( 15, 515, 50, '0168A5', 125, 515, 50, 'B31B0F', 240, 515, 50, '45681F'); return;   //材料地下城材料清單 新版y差+20 ok

		case 51:

			rbm.keepScreenshotPartial( 0,  490,  710,  560);
			var Img1 = rbm.findImage('list_F_icon2.png', 0.90);        //中間圖示 魔晶
			var Img2 = rbm.findImage('list_F_icon.png', 0.90);         //中間圖示 F
			// var Img2 = rbm.findImage('list_water_icon2.png', 0.90);    //中間圖示 水
			// rbm.log('list_F_icon2:', Img1);
			// rbm.log('list_F_icon:', Img2);
			// rbm.log('list_water_icon2:', Img2);
			rbm.releaseScreenshot();

			if(Img1 != undefined && Img2 != undefined){return true;}
			return false;


		case 61: return CheckImageTap( 30,  440, 64,  474, 0.90, 'guildeventicon.png', 1, 1, 1, 50, 2);       return;   //對話頻道橘色驚嘆號

		case 81: return CheckImageTap( 300,  340, 415,  380, 0.90, 'areafightchoice.png', 1, 1, 1, 50, 2);       return;   //競技場挑戰對手文字
		case 82: return CheckImageTap( 390,   70, 440,  140, 0.90, 'arena_rest.png', 1, 1, 1, 50, 2);            return;   //競技場商店文字，當日停戰

		case 91: return CheckImageTap( 600,    0, 720,   60, 0.90, 'guildbosshelpRY.png', 1, 1, 1, 50, 2);       return;   //工會BOSS,右上?圖

		case 101: return CheckImageTap( 625,  10, 710,   70, 0.90, 'mainpagebutton_bk.png', 1, 1, 1, 50, 2, 1);    return;   //右上功能圖示_模糊

	}
}

function recoNum(choiceF) {        //各項數字辨識
	if (!config.isRunning) return false;
	//console.log('各項數字辨識', choiceF);

	switch (choiceF) {
		case  1: return	num_Recognition(Game04Chkpoint[1][1], Game04Chkpoint[1][2], Game04Chkpoint[1][3], Game04Chkpoint[1][4], 0.94, 'num_gray/game4_num_blk_', 1); break;  // 位置1 數字
		case  2: return	num_Recognition(Game04Chkpoint[2][1], Game04Chkpoint[2][2], Game04Chkpoint[2][3], Game04Chkpoint[2][4], 0.94, 'num_gray/game4_num_blk_', 1); break;  // 位置2 數字
		case  3: return	num_Recognition(Game04Chkpoint[3][1], Game04Chkpoint[3][2], Game04Chkpoint[3][3], Game04Chkpoint[3][4], 0.94, 'num_gray/game4_num_blk_', 1); break;  // 位置3 數字
		case  4: return	num_Recognition(Game04Chkpoint[4][1], Game04Chkpoint[4][2], Game04Chkpoint[4][3], Game04Chkpoint[4][4], 0.94, 'num_gray/game4_num_blk_', 1); break;  // 位置4 數字

	}
}


function main() {       //主流程
	if (!config.isRunning) return false;

	getDailyRewardAD();
	underGround();

	getExploration();


	megerStone()
}

////FIRST SETTING
function setFirstTimer() {   //預設值設定 - 時間相關
	DailyAD_Chk = ['', 0, 0, 1, 0, 1, 1];
	DailyAD_X = ['',  60, 300, 540,   60,  300,  540];
	DailyAD_Y = ['', 750, 750, 750, 1110, 1110, 1110];

	manaCheckResults = []


	mergerCycle = 0;
	tapUpTeamLv_CHK = 1;      //確認隊伍等級任務(主畫面)(計數)
	speedEffectChk = 0;       //速度修改後生效確認

	gameBreakChk = 0;

}

function setFirstsetting() {  //預設值設定 - 變數值相關
	fightBoss_SW = 0;         //挑戰BOSS，每次點寶箱前檢查
	tapUpTeamLv_SW = 0;       //點隊伍等級任務(主畫面)(布林值)
	watchADgetReward = 0;     //看廣告每日獎勵
	underGroundSW = 1;        //地下城自動打開關
	getExplorationSW = 1;     //刷探索S級
}



////SCRIPT MENU TEST
function test(cycle){
	rbm.init();
	config.isRunning = true;               //腳本測試用function
	for(var n = 0; n <= cycle; n++) {
		if (!config.isRunning) return false;

		if (n == 0) {
			setFirstTimer();     //設定初始時間值
			setFirstsetting();   //設定初值設定值
		}
		else if (n >= 1) {

			console.log('============================================================================')
			console.log('n = ', n, ', CRA 腳本開始')

			// checkGameStuck(7);

			//underGround();

			getExploration();

			// ggCrackSkillMP();

			// main();
			
			sleep(1000);
			// console.log('n = ', n, ', CRA 腳本結束');
		}
	}
}

////ROBOTMON START & STOP SETTING
function stop() {
	config.isRunning=false;
}

var global = this;
function start(settingString) {
	rbm.init();
	config.isRunning = true;

	setFirstTimer();     //設定初始值-時間
	setFirstsetting();   //設定初始值-數值

	var settings = JSON.parse(settingString);
	console.log(settingString, settings);
	for(var key in settings) {global[key] = settings[key] * 1;};

	while(config.isRunning) { main(); }
}

// 範例：使用 template 模式來合併格子（需先準備 templates 圖檔放在 scriptDir）
function mergeGridTest() {
	rbm.init();
	config.isRunning = true;

	// 範例 templates（請放在 scripts/com.donny.mergemaidcafe/images 內）
	var templates = [
		'item_template_a.png',
		'item_template_b.png',
		'item_template_c.png'
	];

	var result = mergeGrid({
		mode: 'template',
		// 使用者已量測區域與格子為：左上 (75,408)，格子 81x81，7 cols x 9 rows
		x: 75,
		y: 408,
		width: 567,   // 7 * 81
		height: 729,  // 9 * 81
		cols: 7,
		rows: 9,
		templates: templates,
		similarity: 0.90,
		mergeThreshold: 3
	});

	console.log('mergeGridTest result:', result);

	config.isRunning = false;
}