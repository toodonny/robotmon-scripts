importJS('RBM-0.0.3');
importJS('/sdcard/Download/Robotmon/scripts/com.donny.MergeDungeon/lib/donnyLib.js');

////COMMAND START/STOP
//runSwitch = 0;

////ROBOTMON DEFAULT SETTING
var config = {
    appName: 'com.donny.MergeDungeon',
    oriScreenWidth: 720, // source
    oriScreenHeight: 1280,
    oriVirtualButtonHeight: 0,
    oriResizeFactor: 1,
    eventDelay: 50,
    imageThreshold: 1,
    imageQuality: 100,
    resizeFactor: 1, // small -> quickly
    scriptDir: 'scripts/com.donny.MergeDungeon/images',
    isRunning: false,
	PackangName: 'ccom.nanoo.MergeDungeon',
	LaunchActivityName: 'com.unity3d.player.UnityPlayerActivity',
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

		case 50: return checkPointcolor3(360, 640, 40, '00BEFF', 360, 660, 40, 'FFFFFF', 360, 760, 40, '6D370C'); return;   //看box廣告圖示點 ok
		// case 52: return checkPointcolor3( 15, 515, 50, '0168A5', 125, 515, 50, 'B31B0F', 240, 515, 50, '45681F'); return;   //材料地下城材料清單 新版y差+20 ok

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

//MENU CHOICE
function mainMenuChoice(page) {
	if (!config.isRunning) return false;
	if (!useReturn(4)) return false;
	//1st MenuIcon X,Y = 5,1205
	var intX = 5;
	var intY = 1205;

	var disX = 120;
	var disY = 0;

	var checkColor = "CE9663";
	var notcheckColor = "633D42";

	var posX = intX + (page - 1) * disX;
	var posY = intY + (page - 1) * disY;

	for (var i = 0; i < 4; i++){
		var posChk1 = checkPointcolor(posX, posY, 20, checkColor);
		var posChk2 = checkPointcolor(posX, posY, 20, notcheckColor);
		if (posChk1) {
			sleep(500);
			return false;
		} else if (posChk2) {
			tapFor(posX, posY, 5, 60, 500, 200);
		}
		sleep(500);
	}

	console.log("mainMenuChoice :", page);
}

function megerAbilityTap(item, taps) {
	if (!config.isRunning) return false;
	if (!useReturn(4)) return false;

	//1st MenuIcon X,Y = 5,1205
	var intX = 352;
	var intY = 820;

	var disX = 60;
	var disY = 0;

	var posX = intX + (item - 1) * disX;
	var posY = intY + (item - 1) * disY;

	tapFor(posX, posY, taps, 60, 200, 100);
	console.log("megerAbilityTap :", item);
}

////FLOW FUNCTION
function ggCrackWinChk() {
	if (!config.isRunning) return false;

	var foundResults = findImages(sourceImage, targetImage, scoreLimit, resultCountLimit, true);
	for (var k in foundResults) {
		var foundResultsItem = foundResults[k];
		var score = foundResultsItem.score;
		var x = foundResultsItem.x;
		var y = foundResultsItem.y;
	}

	mainMenuChoice(2);
	var maxSoneCrackChk1 = 	CheckImageTap(670, 1150, 715, 1180, 0.95, 'megerMenu_maxSaveStone_nocrack.png', 1, 1, 1, 100, 2, 0);
	sleep(100);
	var maxSoneCrackChk2 = 	CheckImageTap(670, 1150, 715, 1180, 0.95, 'megerMenu_maxSaveStone_crack.png', 1, 1, 1, 100, 2, 0);
	sleep(100);
	
	if (maxSoneCrackChk1) {
		console.log('Meger Menu MaxSaveStone : No Crack')
		megerAbilityTap(2, 4);
		ggCrackStart(1);

	} else if (maxSoneCrackChk2) {
		console.log('Meger Menu MaxSaveStone : Crack')



		sleep(500);
		return false;
	} else {
		console.log('Meger Menu MaxSaveStone : Fail')
		megerAbilityTap(2, 4);

	}
}

function getDailyRewardAD() {
	if (!config.isRunning) return false;
	if (!watchADgetReward) return false;

	for (var i = 1; i <= 6; i++) {
		// console.log('get Daily Reward AD, i :', i, 'Start');
		if (DailyAD_Chk[i]) {
			var tapX = DailyAD_X[i];
			var tapY = DailyAD_Y[i];

			var watchChk = CheckImageTap(40, 745, 685, 1180, 0.80, 'DailyReward_AD_'+i+'.png', 0, 0, 1, 50, 2, 1);
			if (watchChk) {
				for (var j = 1; j < 20; j++) {
					if (!config.isRunning) return false;

					tapFor(tapX, tapY, 1, 100, 1500, 100);
					
					sleep(1000);

					var watchChk = CheckImageTap(40, 745, 685, 1180, 0.80, 'DailyReward_AD_'+i+'.png', 0, 0, 1, 50, 2, 1);
					if (!watchChk) {break;}

				}

				for (var ti = 1; ti <= 42; ti++){
					if (!config.isRunning) return false;

					sleep(1000);
					console.log('AD wait time :', ti, 'sec');
				}
				
				keycode('HOME', 200); sleep(1000);
				keycode('HOME', 200); sleep(2000);

				rbm.startApp(config.PackangName,config.LaunchActivityName);
				sleep(5500);

				tapFor(700, 220, 10, 50, 70, 500, 200);
				sleep(3000);

			}
		}
		
		sleep(100);
		
		// console.log('get Daily Reward AD, i :', i, 'End');
	}
}

function Mergen() {
	if (!config.isRunning) return false;

	tapFor(360, 1180, 12, 50, 50, 50);
	tapFor(360, 1100, 1, 50, 50, 50);
	sleep(200);

	for (var i = 0; i <= 40; i++) {
		if (!config.isRunning) return false;

		if (i == 0 || i == 40) {
			tapFor(360, 1100, 1, 50, 100, 100);
			sleep(150);
		}

		rbm.keepScreenshotPartial(15, 540, 615, 1070);
		if (i == 40 || (i >= 9 && i <= 22)) {
			// tapFor(360, 1100, 1, 50, 100, 100);
			// sleep(1500);

			var num0 = 0;
			if (i > 9) { num0 = '';}
	
			// rbm.keepScreenshotPartial(15, 540, 615, 1070);
			console.log('meger_'+ num0 + i + '.png');
			results = rbm.findImages('meger_'+ num0 + i + '.png', 0.96, 20, false, false);
			
			if (results != '') {

				results = results.sort(function (a, b) {
					return a.y < b.y ? 1 : -1;
				});
	
				for (var index in results) {
					if (!config.isRunning) return false;
					rbm.log(i, index, results[index]);
	
					if (index % 2 == 0) {
						intX1 = -1;
						intY1 = -1;
						intX2 = -1;
						intY2 = -1;
	
						var intX1 = results[index].x;
						var intY1 = results[index].y;
	
					} else {
						var intX2 = results[index].x;
						var intY2 = results[index].y;
					}
	
					console.log(i, intX1, intY1, intX2, intY2);
					if ((index == 0 & intX1 == -1) || (index == 1 & intX2 == -1)){

					}else if (intX1 != -1 & intX2 != -1) {
						tapDown(intX1, intY1, 160, 1);
						moveTo(intX2+20, intY2+20, 100, 1);
						tapUp(intX2+20, intY2+20, 120, 1);
						CheckImageTap(640, 690, 690, 740, 0.95, 'SK_chart_03_03.png', 1, 1, 1, 50, 1, 0);
					}
				}
			}
			rbm.releaseScreenshot();
		}
	}
}

////GG CRACK FLOW
function ggCrackStart(mode) {
	if (!config.isRunning) return false;

	CheckImageTap(5, 100, 55, 660, 0.95, 'GG_startCrack_icon.png', 1, 1, 1, 1500, 1, 1);
	CheckImageTap(100, 60, 175, 1200, 0.95, 'GG_startCrack_game_icon.png', 1, 1, 1, 1500, 1, 1);

	var restScripChk = CheckImageTap(50, 600, 100, 750, 0.95, 'GG_startCrack_restartScript_str.png', 1, 1, 1, 100, 2, 1);
	if (restScripChk) {
		if (!config.isRunning) return false;
		console.log('');

		setFirstTimer();     //設定初始時間值
		// setFirstsetting();   //設定初值設定值
		ggScriptRestart(mode);   //遊戲關閉，GG腳本快速重啟

	} else {
		sleep(2000);
		for (var j = 1; j < 10; j++) {
			if (!config.isRunning) return false;
			if (useReturn(3)) return false;

			var activityChk = CheckImageTap(20, 6, 70, 70, 0.95, 'GG_startCrack_activity_icon.png', 1, 1, 1, 100, 2, 1);
			if (activityChk) {
				if (!config.isRunning) return false;

				var searchChkP = checkPointcolor(290, 58, 15, '80CBC4');
				if (!searchChkP) {
					console.log('search NOT!!!');
					tapFor(290, 32, 2, 80, 100, 500);

				} else {
					console.log('search OK!!!!');
					ggScriptRestart(mode);   //遊戲關閉，GG腳本快速重啟
				}

			} else {
				tapFor(50, 50, 1, 90, 1500, 100);
				CheckImageTap(100, 50, 170, 1235, 0.95, 'GG_startCrack_game_icon.png', 1, 1, 1, 1000, 1, 1);
			}

			sleep(500);
		}
	}
}

function ggScriptRestart(mode) {
	if (!config.isRunning) return false;

	for (var i = 1; i < 30; i++) {
		if (!config.isRunning) return false;

		CheckImageTap(620, 110, 650, 140, 0.85, 'GG_scriptPlay_icon.png', 1, 1, 1, 1200, 1, 1);
		CheckImageTap(560, 600, 650, 950, 0.95, 'GG_scriptRun_icon.png', 1, 1, 1, 1200, 1, 1);
		
		CheckImageTap(50, 600, 100, 750, 0.95, 'GG_startCrack_restartScript_str.png', 1, 1, 1, 1500, 1, 1);
		CheckImageTap(530, 600, 600, 930, 0.95, 'GG_startCrack_MenuBTN_OK.png', 1, 1, 1, 1500, 1, 1);

		if(mode == 1) {
			CheckImageTap(110, 380, 510, 900, 0.95, 'GG_startCrack_restartScript_1.png', 1, 1, 1, 1500, 1, 1);
		}else if (mode == 2) {
			CheckImageTap(110, 380, 510, 900, 0.95, 'GG_startCrack_restartScript_6.png', 1, 1, 1, 1500, 1, 1);
		}else{
			console.log('It is Error!!')
		}
		sleep(1000)

		if (useReturn(3)) {
			console.log("GG StartCrack Restart Script 1st : OK, i :", i);
			break;
		}
	}


}

function ggCrackSkillMP() {
	if (!config.isRunning) return false;

	var chkImageNameOn = ['BOSS_GoBack_BTN', 'Battle_SkillAuto_on', 'Battle_Speedx2_on', 'Stone_win_ability_03_on' ];
	var chkImageNameOff = ['BOSS_Fight_BTN', 'Battle_SkillAuto_off', 'Battle_Speedx2_off', 'Stone_win_ability_03_off' ];

	for (var i = 0; i <= 10; i++) {
		if (!config.isRunning) return false;

		console.log ('i=', i);

		console.log('===========Chk on============');
		for (var j = 1; j <= 3; j++) {
			if (!config.isRunning) return false;
			CheckImageTap(390, 490, 715, 860, 0.90, chkImageNameOn[j]+'.png', 1, 1, 1, 500, 1, 1);
			sleep(50);
		}
			
		console.log('===========Chk off============');
		var crackSkillCHK = 0;
		for (var j = 0; j <= 3; j++) {
			if (!config.isRunning) return false;

			var crackSkillRE = CheckImageTap(390, 490, 715, 860, 0.90, chkImageNameOff[j]+'.png', 0, 0, 0, 0, 2, 1);
			if (crackSkillRE) { crackSkillCHK ++ ;}
			sleep(50);
		}

		console.log('crackSkillCHK ==', crackSkillCHK, ' !!');


		crackSkillmpCHK = 0;
		for (var j = 0; j <= 5; j++) {
			if (!config.isRunning) return false;

			var intX = 116 + j * 120
			var intY = 721

			var searchChkP = checkPointcolor(intX, intY, 15, '73D2E6');  //MP條，藍色
			if (searchChkP) {
				crackSkillmpCHK ++ ;
			}
		}

		console.log('crackSkillmpCHK ==', crackSkillmpCHK, ' !!');

		if  (crackSkillCHK == 4 && crackSkillmpCHK == 6) {
			if (!config.isRunning) return false;

			console.log('is OK to crack MP !!');
			ggCrackStart(2);

			break;
		}

		sleep(2500);
	}
}


////MAIN FLOW FUNCTION
function main() {       //主流程
	if (!config.isRunning) return false;

	getDailyRewardAD();
	
	if (useReturn(3) & !watchADgetReward) {
		if (!config.isRunning) return false;

		console.log('---=== IN Play Screen ===---');

		mergerCycle ++ ;
		console.log("---=== mergerCycle  ===---:", mergerCycle);

		if (mergerCycle >= 10) {
			console.log('---=== mergerCycle >= 10  ===---');
			mainMenuChoice(1);
			var menu1CHK = CheckImageTap(80, 1100, 145, 1175, 0.95, 'main_menu1_chk01.png', 1, 1, 1, 100, 2, 1);
			if (!menu1CHK) {
				gameBreakChk ++

				console.log('---=== gameBreakChk ===---:', gameBreakChk);
				if (gameBreakChk >= 2) {
					rbm.stopApp(config.PackangName); sleep(300);
					rbm.stopApp(config.PackangName); sleep(2000);
				}
			} else {
				gameBreakChk = 0;
			}
			mergerCycle = 0

		} else if (mergerCycle % 9 == 0) {
			megerAbilityTap(1, 6);
			megerAbilityTap(2, 4);
			// mergerCycle = 0;
		}


		ggCrackWinChk();

		if (fightBoss_SW) {
			if (!config.isRunning) return false;

			console.log('----- ----- ----- -----')
			CheckImageTap(550, 500, 680, 580, 0.80, 'BOSS_Fight_BTN.png', 630, 480, 3, 50, 0, 1);
		}

		if (!speedEffectChk) {
			if (!config.isRunning) return false;

			console.log('----- ----- ----- -----')
			var ggiconChk = CheckImageTap(5, 100, 55, 660, 0.95, 'GG_startCrack_icon.png', 1, 1, 1, 100, 2, 1);
			var maxSoneCrackChk2 = 	CheckImageTap(670, 1150, 715, 1180, 0.95, 'megerMenu_maxSaveStone_crack.png', 1, 1, 1, 100, 2, 1);

			if (ggiconChk & maxSoneCrackChk2) {
				tapFor(630, 500, 4, 80, 200, 200);
				speedEffectChk = 1;
			}
		}

		// console.log('----- ----- ----- -----')
		var autoMegerChk1 = CheckImageTap( 475,  800, 515,  860, 0.90, 'Stone_win_ability_03_on.png', 1, 1, 1, 100, 2, 0);
		sleep(100);
		var autoMegerChk2 = CheckImageTap( 475,  800, 515,  860, 0.90, 'Stone_win_ability_03_off.png', 1, 1, 1, 100, 2, 0);
		sleep(100);
		// console.log('----- ----- ----- -----')
		if (autoMegerChk2){
			// console.log('----- ----- ----- -----')
			megerAbilityTap(3, 1);
			
		} else if (autoMegerChk1) {	
			tapFor(125, 920, 10, 50, 70, 2000, 200);
			tapFor(700, 220, 10, 50, 70, 500, 200);

			if (tapUpTeamLv_SW & tapUpTeamLv_CHK) {
				if (!config.isRunning) return false;

				for (var i =  1; i < 4; i++) {
					if (!config.isRunning) return false;

					tapFor(300, 500, 5, 40, 200, 150);
					CheckImageTap(280,  470, 440,  540, 0.95, 'get_rewards_str.png', 300, 500, 5, 200, 0, 1);
					CheckImageTap(250,  600, 450,  640, 0.95, 'rank_up_str.png', 700, 220, 5, 200, 0, 1);

					if (i >= 8) {
						//tapUpTeamLv_CHK = 0;
					}
					sleep(500);
				}
			}
		}
		
	} else {

		console.log('---=== NOT Play Screen ===---');
		CheckImageTap(180,  660, 370,  720, 0.95, 'android_gamestop_restart_str.png', 1, 1, 1, 2000, 1, 0);
		var crushChk = CheckImageTap( 120,  480, 370,  810, 0.95, 'GG_gamecrush_menu_2.png', 1, 1, 1, 100, 2, 0);
		if (crushChk){
			setFirstTimer()
			CheckImageTap(120,  480, 370,  810, 0.95, 'GG_gamecrush_menu_2.png', 1, 1, 1, 62000, 1, 0);
			CheckImageTap(250,  550, 450,  660, 0.95, 'get_offline_rewards_str.png', 182, 1140, 1, 1000, 0, 0);
			ggCrackWinChk();
			CheckImageTap(550, 500, 680, 580, 0.80, 'BOSS_Fight_BTN.png', 700, 220, 2, 50, 1, 0);
			
		}

		CheckImageTap(110, 380, 510, 900, 0.95, 'GG_startCrack_restartScript_1.png', 1, 1, 1, 15000, 1, 0);
		sleep(10);
		CheckImageTap(250,  550, 450,  660, 0.95, 'get_offline_rewards_str.png', 182, 1140, 1, 50, 0, 0);
		sleep(10);
		CheckImageTap(280,  470, 440,  540, 0.95, 'get_rewards_str.png', 700, 220, 2, 50, 0, 0);
		sleep(10);

		CheckImageTap(250,  600, 450,  640, 0.95, 'rank_up_str.png', 700, 220, 10, 50, 0, 0);
		sleep(10);
		
		CheckImageTap(240, 1150, 475, 1260, 0.95, 'tapblankclose_01.png', 700, 220, 2, 50, 0, 0);
		sleep(10);
		CheckImageTap(240, 1150, 475, 1260, 0.95, 'tapblankclose_02.png', 700, 220, 2, 50, 0, 0);
		sleep(10);
		CheckImageTap(640,  165, 710,  240, 0.95, 'character_status_book_icon.png', 100, 1220, 1, 2500, 0, 0);
		sleep(10);
		ggCrackWinChk();

		sleep(1000)


		var outServiceChk = CheckImageTap( 250,  450, 450,  520, 0.95, 'game_out_of_service_str.png', 1, 1, 1, 100, 2, 0);
		if (outServiceChk) {
			rbm.stopApp(config.PackangName); sleep(300);
			rbm.stopApp(config.PackangName); sleep(2000);
			//rbm.startApp(config.PackangName,config.LaunchActivityName);
		}
	}
}




////FIRST SETTING
function setFirstTimer() {   //預設值設定 - 時間相關


}

function setFirstsetting() {  //預設值設定 - 變數值相關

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

			Mergen();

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
