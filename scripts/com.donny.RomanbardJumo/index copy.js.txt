importJS('RBM-0.0.3');
importJS('donnyLib');

var config = {
    appName: 'com.donny.RomanbardJumo',
    oriScreenWidth: 720, // source
    oriScreenHeight: 1280,
    oriVirtualButtonHeight: 0,
    oriResizeFactor: 1,
    eventDelay: 50,
    imageThreshold: 1,
    imageQuality: 100,
    resizeFactor: 1, // small -> quickly
    scriptDir: 'scripts/com.donny.RomanbardJumo/images',
    isRunning: false,
	PackangName: 'com.Romanbard.Jumo',
	LaunchActivityName: 'com.unity3d.player.UnityPlayerActivity',
	ggPackageName: '',
	ggLaunchActivityName: ''

	
  };
  var rbm = new RBM(config);
  rbm.init();

//==============================功能性function=====================================//

function useReturn(choiceF){          //各項回授點檢查
	if (!config.isRunning) return false;
	//console.log('各項升級限制條件');

	switch (choiceF) {
		case  1: return CheckImageTap( 517, 133, 560, 540, 0.90, 'main_screen_jade.png', 1, 1, 1, 50, 2, 0); return;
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
	}
}

function recoNum(choiceF) {        //各項數字辨識
	if (!config.isRunning) return false;
	//console.log('各項數字辨識', choiceF);

	switch (choiceF) {
		case  1: return	num_Recognition(335, 554, 450, 598, 0.90, 'num_origin/rand_DAY_num1_', 1); break;  // DAY 位置 數字
		case  2: return	num_Recognition(335,  17, 450,  48, 0.90, 'num_origin/rand_DAY_num2_', 1); break;  // 
		case  3: return	num_Recognition(335, 554, 450, 598, 0.90, 'num_origin/rand_num_', 1); break;  // 
		case  4: return	num_Recognition(335, 554, 450, 598, 0.90, 'num_origin/rand_num_', 1); break;  // 

	}
}

//GENERAL FUNCTION
function waitTimer(waitTime) {   //等待時間
	if (!config.isRunning) return false;

	for (var i = 0; i <= waitTime; i++) {
		sleep(1000);
		console.log('waitTimer :', i, 'sec');
	}
}

function watchADget(t) {     //觀看廣告獲得獎勵 t:主要秒數
	if (!config.isRunning) return false;
	console.log('觀看廣告獲得獎勵');

	for (var i = 1; i <= t; i++) {
		if (!config.isRunning) return false;

		sleep(1000);
		console.log('觀看廣告 WaitTime：', i, 'sec');

		// 檢查是否回到遊戲
		if (i >= 3) {

			noADPlay();

			var appObj = donnycurrentApp(); 
			if (appObj && appObj.packageName) {
				// console.log('【系統檢查】目前最上層應用：' + appObj.packageName);
				// console.log('【系統檢查】目前最上層頁面：' + appObj.activityName);
				
				// 【核心修正】：同時比對包名與大廳的 Activity 名稱！
				// 只有包名相同，且活動頁面正是大廳（UnityPlayerActivity）時，才算「真正重回遊戲大廳」
				if (appObj.packageName === config.PackangName && 
					appObj.activityName.indexOf('UnityPlayerActivity') !== -1) {
					
					if (useReturn(1)) {
						console.log('回到遊戲畫面！');
						sleep(1500); 
						return true;

					}else {
						// keycode('BACK', 200); sleep(200);
						debugFC();
					}

				}
			}
		}

		if (i > 3) {
			var adRes = autoCheckAndHandlePage();
			console.log('autoCheckAndHandlePage():', adRes);
		}
	}
}

//THIS GAME SHARE FUNCTION
function tapX100Max(ts, delay) {    //點擊X100最大值 ts:次數
	if (!config.isRunning) return false;

	tapFor(625, 600, ts, 50, 100, delay);
}

function tapUpDownList(arrt, delay, sp) {   //長短選單 1:長選單 2:短選單
	if (!config.isRunning) return false;

	if (arrt == 1) {
		tapFor(680, 520, 1, 50, 120, delay);
	} else if (arrt == 2) {
		tapFor(680, 150, 1, 50, 120, delay);
	}

	if (sp > 0) {
		for (var i = 0; i < sp; i++){
			DIY_swipe( 360, 580, 360, 1120, 20, 50, 300, 1);
		}
		sleep(300);
	}
}

function arrayTapList(x1, y1, sp, ts, mode) {  //cake1:165,700 ; cake2:165,320 ; waiter:165,390 ; waiter2:165,310 ; mode: 1:nocolorchk 2:colorchk
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;

	var intX = x1;
	var intY = y1;

	var disX = 360;
	var disY = 150;

	var checkColor = "F8C56D";
	var notcheckColor = "B3B3B3";

	for (var k = 0; k < ts; k++){
		for (var i = 0; i < 6; i++){
			for (var j = 0; j < 2; j++){
				if (!config.isRunning) return false;
				// if (!useReturn(1)) return false;

				var posX = intX + j * disX;
				var posY = intY + i * disY;

				if (posY > 1175) {break;}

				if (mode == 1) {
					tapFor(posX, posY, 2, 40, 100, 100);
				}else if (mode == 2) {
					var posChk1 = checkPointColor(posX, posY, 20, checkColor);
					if (posChk1) {
						tapFor(posX, posY, 2, 40, 100, 100);
					}
				}

			}
		}
	
		if (sp > 0) {
			for (var i = 0; i < sp; i++){
				DIY_swipe( 360, 1120, 360, 580, 20, 50, 300, 1);
			}
			sleep(300);
		}
	}
}

//MENU CHOICE
function mainMenuChoice(page) {
	if (!config.isRunning) return false;
	//1st MenuIcon X,Y = 70,1275
	var intX = 80;
	var intY = 1275;

	var disX = 140;
	var disY = 0;

	var checkColor = "A59280";
	var notcheckColor = "D7C9AB";

	var posX = intX + (page - 1) * disX;
	var posY = intY + (page - 1) * disY;

	for (var i = 0; i < 5; i++){
		var posChk1 = checkPointColor(posX, posY, 20, checkColor);
		var posChk2 = checkPointColor(posX, posY, 20, notcheckColor);
		if (posChk1) {
			sleep(300);
			return false;
		} else if (posChk2) {
			tapFor(posX, posY, 2, 60, 200, 200);
		}
		sleep(300);
	}

	console.log("mainMenuChoice :", page);
}

//FLOW FUNCTION
function productCake(mode) {     //mode 1:rebrith 1st ; 2:upgrade 2nd
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;
	console.log('productCake : 執行蛋糕升級!');

	mainMenuChoice(1);
	sleep(100);
			
	tapX100Max(1, 200); 		//點擊X100最大值 1次
	tapUpDownList(1, 500, 2);   //向上

	if (mode == 1) {
		arrayTapList(165, 410, 1, 1, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
		arrayTapList(165, 1090, 1, 5, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
	} else if (mode == 2) {
		arrayTapList(165, 410, 3, 1, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
		arrayTapList(165, 320, 0, 1, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
	}

	tapUpDownList(2, 600, 0);   //向下
	tapX100Max(4, 600); 		//點擊X100最大值 4次

}

function waiterUpgrade(mode) {  //mode 1:rebrith 1st ; 2:upgrade 2nd
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;
	console.log('waiterUpgrade : 執行店小二升級!');

	mainMenuChoice(2);
	sleep(100);
			
	tapX100Max(1, 200); 		//點擊X100最大值 1次
	tapUpDownList(1, 500, 2);      //向上

	if (mode == 1) {
		arrayTapList(165, 400, 0, 1, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
		arrayTapList(165, 1070, 1, 4, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
	} else if (mode == 2) {
		arrayTapList(165, 400, 3, 1, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
		arrayTapList(165, 310, 0, 1, 1);  //cake1:165,710 ; cake2:165,320 ; waiter1:165,390 ; waiter2:165,310
	}

	tapUpDownList(2, 600, 0);     //向下
	tapX100Max(4, 600); 		//點擊X100最大值 4次	

}

function innUpgrade() {
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;
	console.log('innUpgrade : 執行旅館升級!');

	mainMenuChoice(3);
	sleep(100);

	tapFor(600, 750, 5, 50, 100, 500);

	tapFor(600,  605, 2, 40, 70, 300);
	tapFor(580, 1090, 2, 40, 70, 300);
	tapFor(530,  730, 2, 40, 70, 300);
	tapFor(580, 1090, 2, 40, 70, 300);
	tapFor(360, 1220, 2, 40, 70, 300);
	
}

function rebirthUpgrade(reDay) {
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;
    if (Date.now() - lastRebirthTime < 5000) { return false; }   // 重覆執行需間隔5秒以上
	console.log('rebirthUpgrade : 執行重生升級!');

	// var DAY = recoNum(2);
	// console.log('DAY :', DAY);
	if (DAY >= reDay) {
		console.log(DAY, '>=', reDay, '執行重生升級!');

		mainMenuChoice(4);
		sleep(100);

		tapFor(590, 690, 2, 50, 100, 1500);
		tapFor(465, 1030, 1, 50, 100, 800);
		tapFor(490, 820, 2, 50, 100, 800);

		waitTimer(3);  //等待5秒

		watchADget(120);  //觀看廣告獲得獎勵 120秒

		tapFor(460, 1240, 6, 50, 120, 1500);
		tapFor(360, 1110, 6, 50, 120, 1500);

		afterRebirthSW = 1;  //重生後升級開關
		maxStageDay = 0; 
		lastDayProgressTime = Date.now();

	}else {
		// console.log(DAY, '<', reDay, '不執行重生升級!');
	}

	lastRebirthTime = Date.now();
}

function afterRebirth() {
	if (!config.isRunning) {return false;}
	if (!useReturn(1)) return false;
	if (!afterRebirthSW) {return false;}
	console.log('afterRebirth：執行重生後升級!', ', afterDoCount：', afterDoCount);

	if (afterRebirthSW) {
		afterDoCount++;
		// console.log('afterDoCount = ', afterDoCount);
		if (afterDoCount <= 3){
			sleep(500);
			return false;
		}
	}

	productCake(1);
	sleep(150);

	waiterUpgrade(1);
	sleep(150);

	innUpgrade();
	sleep(150);

	productCake(2);
	sleep(150);

	waiterUpgrade(2);
	sleep(150);

	innUpgrade();
	sleep(150);

	afterRebirthSW = 0;  //重生後升級開關
	afterDoCount = 0;
}

function upgradeToBirth() {
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;
	if (Date.now() - lastToUpgradeTime < 60000) { return false; }   // 重覆執行需間隔60秒以上
	console.log('upgradeToBirth : 執行升級到重生!');
	
	var cokeUpMaxDay = 4300;
	var cokeUpMinDay = 6300;
	if (DAY > cokeUpMaxDay && DAY < cokeUpMinDay) {
		console.log(cokeUpMaxDay, '<', DAY, '<', cokeUpMinDay, ', 糖餅升級到重生!');
		mainMenuChoice(1);
		sleep(100);

		DIY_swipe( 360, 1120, 360, 580, 20, 50, 300, 1);
		DIY_swipe( 360, 1120, 360, 580, 20, 50, 300, 1);

		tapFor(184, 1076, 4, 50, 50, 100);
		tapFor(548,  919, 4, 50, 50, 1000);
	}

	var waiterUpMaxDay = cokeUpMinDay;
	var waiterUpMinDay = 9100;
	if (DAY > waiterUpMaxDay && DAY < waiterUpMinDay) {
		console.log(waiterUpMaxDay, '<', DAY, '<', waiterUpMinDay, ', 夥計升級到重生!');
		mainMenuChoice(2);
		sleep(100);

		DIY_swipe( 360, 1120, 360, 580, 20, 50, 300, 1);
		DIY_swipe( 360, 1120, 360, 580, 20, 50, 300, 1);

		tapFor(550, 1050, 4, 50, 50, 100);
		tapFor(190, 1050, 4, 50, 50, 100);
		tapFor(550, 900, 4, 50, 50, 100);
		tapFor(190, 900, 4, 50, 50, 100);
		tapFor(550, 750, 4, 50, 50, 100);
		tapFor(190, 750, 4, 50, 50, 1000);
		
	}

	lastToUpgradeTime = Date.now();
}

function tapGetCake(mod) {    //mod: 1:不點山神  2:點山神
	if (!config.isRunning) {return false;}
	if (!useReturn(1)) return false;
	if (afterRebirthSW) {return false;}
	console.log('點擊拿餅!');
	
	var tapX = 120; 
	var tapY = 25;
	if (mod == 1) {
	}else if (mod == 2) {
		tapX = 180; 
		tapY = 285;
	}else {return false;}

	for (var i = 1; i <= 20; i++){
		if (!useReturn(1)) {sleep(500); return false;}
		tapFor(tapX, tapY, 10, 30, 30, 100);
		if (i % 5 == 0) {
			sleep(50);
		}
		if (i % 5 == 0) {
			console.log('tapGetCake:', i + '/20 cycle');
		}
	}
}

function tapGodWatchAD(mod) {    //mod: 山神獎勵 1:直接領取  2:看廣告獲取
	if (!config.isRunning) {return false;}
	if (useReturn(1)) {return false;}

	if (mod == 1) {
		var tapX = 200;
		var tapY = 960;
	}else if (mod == 2) {
		var tapX = 500;
		var tapY = 960;
	}else {return false;}

	// console.log('tapX:', tapX, ', tapY:', tapY);
	var ADcheckColor1 = "5B8AD1";
	var ADcheckColor2 = "DA3979";

	var posChk1 = checkPointColor(180, 285, 20, ADcheckColor1);
	var posChk2 = checkPointColor(180, 780, 20, ADcheckColor2);
	if (posChk1 && posChk2) {
		tapFor(tapX, tapY, 2, 50, 100, 1000);
		if (mod == 2) {
			console.log('觀看廣告獲得山神獎勵!');
			watchADget(80);
		}else if (mod == 1) {
			console.log('直接領取山神獎勵!');
		}
	}
}

function getStoreReward() {
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;
	console.log('getStoreReward : 執行每日商店獎勵!');
	
	var checkColor1 = "5B8AD1";   //AD ICON COLOR BULE

	var posChk1 = checkPointColor( 605, 1195, 20, checkColor1);
	if (posChk1) {
		console.log('領取每日商店獎勵!');
		mainMenuChoice(5);
		sleep(100);

		var posChk1_1 = checkPointColor( 530, 575, 20, checkColor1);
		if (posChk1_1) {
			console.log('購買翡翠!');
			tapFor(610, 620, 1, 60, 100, 800);
			DIY_swipe(665, 1010, 665, 480, 20, 50, 300, 1);
			DIY_swipe(665, 1010, 665, 480, 20, 50, 300, 1);
			DIY_swipe(665, 1010, 665, 480, 20, 50, 1000, 1);

			var posChk1_1_1 = checkPointColor( 70, 450, 20, checkColor1);
			if (posChk1_1_1) {
				console.log('觀看廣告獲得一把翡翠 8個!');
				tapFor(150, 580, 2, 60, 100, 800);
				watchADget(120);  //觀看廣告獲得獎勵 120秒
			}
		}

		var posChk1_2 = checkPointColor( 530, 720, 20, checkColor1);
		if (posChk1_2) {
			console.log('管理員/探索寶物!');
			tapFor(610, 770, 1, 60, 100, 800);

			var posChk1_2_1 = checkPointColor( 80, 565, 20, checkColor1);
			var posChk1_2_2 = checkPointColor( 80, 920, 20, checkColor1);
			if (posChk1_2_1) {
				console.log('探索管理員!');
				tapFor(160, 590, 2, 60, 100, 800);
			} else if (posChk1_2_2) {
				console.log('探索寶物!');
				tapFor(160, 950, 2, 60, 100, 800);
			}

			if (posChk1_2_1 || posChk1_2_2) {
				watchADget(120);  //觀看廣告獲得獎勵 120秒
			}
		}
	}
}

function getCakeAttcakBuffer() {
	if (!config.isRunning || !useReturn(1)) return false;

	// 2. 在開頭檢查距離上次執行是否滿 2 分鐘
	var now = Date.now();
	if (now - lastBufferTime < INTERVAL_2_MIN) {
		return false;
	}

	var COLOR_AD = "5B8AD1";    // AD ICON COLOR BLUE
	var COLOR_NO_AD = "363646"; // NO AD ICON COLOR BLUE

	var bufferList = [
		{ x: 110, label: '糖餅生產x2', chk: bufferCakeChk },
		{ x: 250, label: '夥計攻擊x2', chk: bufferAttackChk }
	];

	for (var i = 0; i < bufferList.length; i++) {
		var item = bufferList[i];
		if (!item.chk) continue;

		tapFor(item.x, 460, 2, 50, 100, 800);
		if (!checkPointColor(470, 500, 10, COLOR_AD)) continue;
		console.log(item.label + ' AD增益！！');

		var getRewardColorChk = checkPointColor(510, 1210, 10, COLOR_AD);
		if (getRewardColorChk) {
			tapFor(600, 1210, 3, 50, 100, 200);		
		}

		if (checkPointColor(560, 760, 10, COLOR_AD)) {
			console.log(item.label + ' AD增，達目標！！');
			if (i === 0) bufferCakeChk = 0;
			if (i === 1) bufferAttackChk = 0;
			break;
		} else if (checkPointColor(560, 760, 10, COLOR_NO_AD)) {
			tapFor(560, 850, 1, 60, 100, 800);
		}
	}

	// 3. 放在整個函式的最底部：等檢查與看廣告都結束後，才更新時間戳記
	lastBufferTime = Date.now();
}

function noADPlay() {
	if (!config.isRunning) return false;
	// console.log('檢查無廣告可看!!');

	var targetPoints = [
		{ x: 433, y: 801, color: "FFE192" },
		{ x: 334, y: 680, color: "DA3979" },
		{ x: 386, y: 344, color: "241A1D" },
		{ x: 358, y: 269, color: "FAF5F2" }
	];

	var allMatch = true;
	for (var i = 0; i < targetPoints.length; i++) {
		var pt = targetPoints[i];
		if (!checkPointColor(pt.x, pt.y, 20, pt.color)) {
			allMatch = false;
			break; // 只要有一點不符合就直接跳出
		}
	}

	if (allMatch) {
		// 4個點位顏色全部符合，在此寫入你要執行的點擊或動作
		console.log("4點顏色比對成功, 點選無廣告可看！");
		tapFor(360, 780, 5, 50, 200, 1000);
	}
}

function checkStageStuck() {
	if (!config.isRunning) return false;
	if (afterRebirthSW == 1) return false; // 已經在補升排隊中就不重複觸發

	if (DAY <= 0) {
		lastDayProgressTime += 2000; // 畫面被遮擋期間順延計時，避免誤判卡關
		return false;
	}

	// 情況 A：正常往前推進（每次推進幅度在 500 關以內）
	if (DAY > maxStageDay && (maxStageDay === 0 || (DAY - maxStageDay) < 500)) {
		maxStageDay = DAY;
		candidateStageDay = 0;
		lastDayProgressTime = Date.now();
		return false;
	}

	// 情況 B：解決死循環核心！若讀到的關卡比 maxStageDay 高出 500 以上
	if (DAY >= maxStageDay + 500) {
		// 如果連續兩次讀到的高關卡數值相近（誤差在 100 關內），代表不是單次誤判，而是之前 maxStageDay 抓太低！
		if (candidateStageDay > 0 && Math.abs(DAY - candidateStageDay) < 100) {
			console.log('【關卡校正】連續確認真實關卡為 DAY ' + DAY + '，自動修正 maxStageDay（原誤判為 ' + maxStageDay + '）');
			maxStageDay = DAY;
			candidateStageDay = 0;
			lastDayProgressTime = Date.now();
			return false;
		} else {
			// 第一次讀到暴增關卡，先記下來等下一輪確認
			candidateStageDay = DAY;
			return false;
		}
	}

	// 情況 C：若最高關卡停留在原地超過 3 分鐘 (180,000 毫秒)，判定為升級未完成或卡關
	if ((Date.now() - lastDayProgressTime) >= 180000) {
		console.log('【異常偵測】最高關卡停留在 DAY ' + maxStageDay + ' 已達 3 分鐘，觸發 afterRebirthSW = 1 進行補升！');
		afterRebirthSW = 1;
		afterDoCount = 6;                 // 直接跳過前 5 次等待，本輪立刻執行升級
		lastDayProgressTime = Date.now(); // 重置計時，若 3 分鐘後仍卡住可再次觸發
		return true;
	}
	return false;
}

function debugFC() {
	if (!config.isRunning) return false;
	console.log('執行debugFC!');

	var appObj = donnycurrentApp(); 
	if (appObj && appObj.packageName) {
		if (appObj.packageName === config.PackangName && 
			appObj.activityName.indexOf('UnityPlayerActivity') !== -1) {
			
			CheckImageTap(280, 1183, 426, 1225, 0.95, 'rebirthGetReward.png', 1, 1, 1, 50, 1, 0);

			if (!useReturn(1)) {
				keycode('BACK', 200); sleep(400);
			}
		}
	}
}

/////QUESTS
function underGround() {
	if (!config.isRunning) return false;
	if (!underGroundSW) return false;

	for (i = 0; i <= 0; i++){
		var fileName = 'under_010' + i + '_choiceRoom.png'

		if(i == 0) {
			var choiceRoom = CheckImageTap(285, 145, 440, 200, 0.95, fileName, 1, 1, 1, 100, 2, 1);
		}else {
			var choiceRoom = CheckImageTap(320, 690, 600, 850, 0.95, fileName, 1, 1, 1, 100, 2, 1);
		}

		if (choiceRoom) {
			tapFor(430, 670, 2, 50, 100, 1000);
			tapFor(640, 1230, 2, 50, 100, 2000);
			break;
		}
	}

	var choiceRoom = CheckImageTap(280, 600, 440, 650, 0.95, 'under_0200_choiceTactics.png', 1, 1, 1, 100, 2, 1);
	if (choiceRoom) {
		for(var i = 1; i <= 4; i++) {
			if (!config.isRunning) return false;

			var choceFinish = CheckImageTap(90, 915, 630, 945, 0.95, "under_0299_tactics.png", 1, 1, 1, 100, 2, 1);
			if (choceFinish) {
				tapFor(610, 1180, 3, 50, 100, 1000);
				break;
			}

			var fileName = "under_020" + i +"_tactics.png"
			CheckImageTap(45, 760, 605, 820, 0.95, fileName, 1, 1, 2, 700, 1, 1);

			sleep(100);
		}
	}

	CheckImageTap(470, 1090, 535, 1130, 0.95, 'under_0300_tactics.png', 1, 1, 5, 1000, 1, 1);
	

	for (i = 1; i <= 60; i++) {
		if (!config.isRunning) return false;

		var fighting = getOver = CheckImageTap(5, 730, 55, 780, 0.95, 'under_0600_markFighting.png', 1, 1, 2, 1000, 2, 0);
		if(fighting) {
			sleep(1000);
			console.log('Fighting ', i, 'sec...');
		}else{
			break;
		}

	}

	CheckImageTap(180, 630, 350, 880, 0.95, 'under_0401_fightOver.png', 120, 1215, 2, 1000, 0, 1);
	CheckImageTap(280, 830, 450, 880, 0.95, 'under_0400_fightOver.png', 610, 1180, 3, 1000, 0, 1);

	var getOver = CheckImageTap(255, 830, 360, 880, 0.95, 'under_0500_gateOver.png', 1, 1, 2, 1000, 2, 1);
	if (getOver) {
		tapFor(360, 1050, 4, 50, 100, 1000);
		tapFor(120, 1215, 11, 50, 100, 1000);

		// underGroundSW = 0;
		return false;
	}

	CheckImageTap(580, 1040, 650, 1090, 0.95, 'under_0700_intounderground.png', 1, 1, 1, 1000, 1, 1);
	
	CheckImageTap(30, 970, 130, 1060, 0.95, 'under_0800_undergroundLevel35.png', 610, 1015, 1, 1500, 0, 1);
	CheckImageTap(500, 620, 600, 690, 0.95, 'under_0801_undergroundGO.png', 1, 1, 1, 1000, 1, 1);

	var ticketOver = CheckImageTap(565, 200, 650, 240, 0.95, 'under_0802_ticketx0.png', 1, 1, 1, 1, 2, 1);
	if (ticketOver) {
		tapFor(120, 1215, 5, 100, 100, 1000);

		underGroundSW = 0;
		return false;
	}
}

function checkGameStuck(chkL) {
	if (!config.isRunning) return false;

	var manaCheck = ['', 'bar_mana_01.png', 'bar_mana_02.png', 'bar_mana_03.png'];

	intX = 0
	intY = 719
	finX = 118
	finY = 727

	for (var i = 1; i <= 3; i++) {
		rbm.keepScreenshotPartial( intX, intY, finX, finY);  //x2 + x3 倍速選單圖示

		var targetImg1 = rbm.findImage(manaCheck[i], 0.96);
		if (targetImg1 != undefined) {
			rbm.log(manaCheck[i] + ':', targetImg1);
			count = manaCheckResults.push(targetImg1.x);
			break;
		} else {
			rbm.log(manaCheck[i] + ':', 'Not Found!!');
		}
		rbm.releaseScreenshot();
	}

	// manaCheckResults = [1, 1, 1, 1, 1, 1, 1];

    if (count > chkL) {
        manaCheckResults.shift(); // 若長度超過 5，則刪除第一個元素
		
		var allEqual = manaCheckResults.every(function(val) {
			return val === manaCheckResults[0];
		});

    }else{
		allEqual = 0;
	}
	rbm.log(count, ', ', manaCheckResults)

	rbm.log('allEqual:', allEqual);

	return allEqual
}

function getExploration() {
	if (!config.isRunning) return false;
	if (!getExplorationSW) return false;

	
	CheckImageTap(300, 1020, 420, 1070, 0.95, "explor_getAllquest_List.png", 1, 1, 1, 1000, 1, 1);
	CheckImageTap(180, 620, 300, 700, 0.95, "explor_cancle.png", 1, 1, 1, 1000, 1, 1);
	
	var rankSCHK = CheckImageTap(70, 240, 180, 420, 0.95, "explor_rank_S.png", 1, 1, 1, 100, 2, 1);
	if(rankSCHK == 1) {
		CheckImageTap(480, 340, 620, 410, 0.95, "explor_rank_Start.png", 1, 1, 1, 1500, 1, 1);
	}else {
		CheckImageTap(485, 880, 630, 960, 0.95, "explor_reset_List.png", 1, 1, 1, 100, 1, 1);
	}

	var emptySCHK = CheckImageTap(425, 157, 570, 330, 0.95, "explor_select_empty.png", 1, 1, 1, 100, 2, 1);
	if(emptySCHK == 1) {
		tapFor(160, 670, 1, 80, 100, 300);
		tapFor(295, 670, 1, 80, 100, 300);
		tapFor(430, 670, 1, 80, 100, 300);
		tapFor(470, 1110, 1, 80, 100, 300);
	}

	var percentCHK = CheckImageTap(500, 340, 600, 390, 0.95, "explor_quest%.png", 1, 1, 1, 100, 2, 1);
	if(percentCHK == 1) {
		tapFor(120, 1215, 5, 100, 100, 1000);

		getExplorationSW = 0;
		return false;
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

				var searchChkP = checkPointColor(290, 58, 15, '80CBC4');
				console.log(j, ', searchChkP :', searchChkP);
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

			var searchChkP = checkPointColor(intX, intY, 15, '73D2E6');  //MP條，藍色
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

	DAY = recoNum(2);
	console.log('DAY :', DAY, ', reDAY：', rebirthDay);
	
	checkStageStuck();

	getStoreReward();
	rebirthUpgrade(rebirthDay);
	noADPlay();
	
	afterRebirth();
	upgradeToBirth();

	getCakeAttcakBuffer();
	tapGetCake(tapGodMod);
	tapGodWatchAD(tapGodADMod);

	waitTimer(1);
	debugFC();

}


//// TEST FUNCTION
function forceBackToGame() {
    console.log('【系統檢查】透過官方 API 啟動/喚醒遊戲...');
    rbm.startApp(config.PackangName, config.LaunchActivityName);
    
    // 用 for 迴圈做安全限時檢查（10次 = 10秒）
    for (var count = 0; count < 10; count++) {
        sleep(1000); // 每秒檢查一次
        
        var appObj = donnycurrentApp(); 
        if (appObj && appObj.packageName) {
            console.log('【系統檢查】目前最上層應用：' + appObj.packageName);
            
            // 成功回到遊戲：直接 return true 跳出整個 function
            if (appObj.packageName === config.PackangName) {
                console.log('【成功】已安全回到遊戲畫面！');
                sleep(1500); 
                return true;
            }
        }
        console.log('【等待】畫面切換中，重試第 ' + (count + 1) + ' 次...');
    }
    
    // 保底退場：如果 10 次跑完都沒進入上面的 if，代表真的卡死了
    console.log('【警告】超時 10 秒仍未能成功切回遊戲！');
    return false;
}

function clickAdByUiNode() {
    console.log('【UI檢查】安全流控制：啟動底層節點過濾...');
    
    var targetKeywords = [
        'close', 'Close', 'CLOSE', 'tt_video_ad_close_layout',
        'skip', 'Skip', 'SKIP', '跳過', '關閉', 'next', 'Next'
    ];
    
    // 使用你最信任的 for 迴圈
    for (var i = 0; i < targetKeywords.length; i++) {
        var keyword = targetKeywords[i];
        
        // 【核心修正】：在指令最後面加上 " || true"
        // 這樣就算 grep 找不到關閉按鈕，也會強制回傳成功，100% 消除 [Error] exit status 1 的假警報
        var cmd = 'uiautomator dump /dev/tty 2>/dev/null | grep -iE "' + keyword + '" | grep -oE \'bounds="\\[[0-9]+,[0-9]+\\]\\[[0-9]+,[0-9]+\\]"\' || true';
        
        var matchLine = execute(cmd);
        
        // 如果真的有撈到座標字串
        if (matchLine && matchLine.indexOf('bounds') !== -1) {
            console.log('【成功】第 ' + (i + 1) + ' 輪過濾命中特徵：' + keyword);
            
            var regex = /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/;
            var match = matchLine.match(regex);
            
            if (match) {
                var x1 = parseInt(match[1]);
                var y1 = parseInt(match[2]);
                var x2 = parseInt(match[3]);
                var y2 = parseInt(match[4]);
                
                var clickX = Math.floor((x1 + x2) / 2);
                var clickY = Math.floor((y1 + y2) / 2);
                
                console.log('【定位】計算出安全節點座標：(' + clickX + ', ' + clickY + ')，執行點擊！');
                tap(clickX, clickY, 120);
                sleep(1000);
                return true; // 成功點擊，直接退場
            }
        }
    }
    
    console.log('【UI檢查】本輪安全過濾未發現符合的廣告關閉節點。');
    return false;
}

function debugDumpAdUiNodes() {
    console.log('=============== 【廣告 UI 節點診斷開始】 ===============');
    
    // 1. 安全抓取畫面上所有的 text 屬性（按鈕文字）
    var cmdText = "uiautomator dump /dev/tty 2>/dev/null | grep -oE 'text=\"[^\"]+\"' | sort -u || true";
    var allTexts = execute(cmdText);
    console.log('【當前畫面所有文字 text】:\n' + allTexts);
    
    // 2. 安全抓取畫面上所有的 resource-id 屬性（內部控制項 ID）
    var cmdId = "uiautomator dump /dev/tty 2>/dev/null | grep -oE 'resource-id=\"[^\"]+\"' | sort -u || true";
    var allIds = execute(cmdId);
    console.log('【當前畫面所有元件 ID】:\n' + allIds);
    
    console.log('=============== 【廣告 UI 節點診斷結束】 ===============');
}

// ==================== [ 1. 全域頁面策略對照表 ] ====================
var pageStrategies = {
    // 遊戲主程式大廳
    'Game_Main_Lobby': {
        pkg: 'com.Romanbard.Jumo',
        act: 'com.unity3d.player.UnityPlayerActivity',
        action: function() {
            console.log('確認身在遊戲主程式大廳！');
            return false; 
        }
    },

    //Google Play 半透明安裝彈窗
    'GooglePlay_Transparent': {
        pkg: 'com.android.vending',
        act: 'TransparentMainActivity', // 使用模糊比對，包含這個字眼就算
        action: 
			function() {
				console.log('【策略觸發】偵測到 Google Play 透明安裝彈窗！');
				keycode('BACK', 300); sleep(300);
				keycode('BACK', 300); sleep(300);
				keycode('BACK', 300); sleep(3000);
				return true;
			}
    },

    // Google Play 商店獨立主程式大廳面
    'GooglePlay_MainActivity': {
        pkg: 'com.android.vending',
        act: 'com.google.android.finsky.activities.MainActivity',
        action: function() {
            console.log('偵測到 Google Play 商店主程式大廳！');
            keycode('BACK', 300); sleep(300);
            return true;
        }
    },

    // AppLovin 全螢幕廣告 Activity 畫面
    'AppLovin_Fullscreen_Ad': {
        pkg: 'com.Romanbard.Jumo', // 包名一樣在遊戲內
        act: 'com.applovin.adview.AppLovinFullscreenActivity',
        action: function() {
            console.log('偵測到 AppLovin 全螢幕廣告！');
			waitTimer(5);
            tapFor(673, 38, 1, 50, 100, 100);
            tapFor( 43, 59, 3, 50, 100, 100);
			keycode('BACK', 300)
			keycode('BACK', 300)
			keycode('BACK', 300)
			keycode('BACK', 1000)
			tapFor(80, 30, 2, 50, 100, 1000);
			
			for (var i = 1; i <= 10; i++) {
				var imgchk1 = CheckImageTap( 15, 10, 150, 55, 0.985, 'AD_check_mark_01.png', 1, 1, 2, 500, 2, 0);
				var imgchk2 = CheckImageTap( 15, 10, 150, 55, 0.985, 'AD_check_mark_02.png', 1, 1, 2, 500, 2, 0);
				if (imgchk1 || imgchk2) {
					tapFor(80, 30, 2, 50, 100, 1000);
					keycode('BACK', 300)
					keycode('BACK', 300)
					keycode('BACK', 300)
					keycode('BACK', 1000)

				}
				sleep(500);
			}


            return true;
        }
    },

    // Unity Ads 全螢幕網頁廣告播放器
    'Unity_FullScreen_WebView': {
        pkg: 'com.Romanbard.Jumo', 
        act: 'com.unity3d.ads.adplayer.FullScreenWebViewDisplay',
        action: function() {
            console.log('【策略觸發】偵測到 Unity Ads 全螢幕網頁廣告！');
            tapFor(673, 38, 1, 50, 100, 100);
            tapFor( 43, 59, 3, 50, 100, 100);
            return true;
        }
    },

    // Google Play 透明安裝彈窗的全新 Hsdp 別名外殼
    'GooglePlay_HsdpAlias': {
        pkg: 'com.android.vending',
        act: 'com.google.android.finsky.transparentmainactivity.HsdpAlias',
        action: function() {
            console.log('偵測到 Google Play 透明彈窗別名 (HsdpAlias)！');
            keycode('BACK', 300); 
            sleep(300);
            return true;
        }
    },

    // Google Chrome 外部瀏覽器網頁
    'External_Chrome_Browser': {
        pkg: 'com.android.chrome',
        act: 'org.chromium.chrome.browser.ChromeTabbedActivity',
        action: function() {
            console.log('偵測到不小心跳出至 Chrome 瀏覽器！');
            sleep(1200); // 給桌面 1.2 秒的緩衝反應時間
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(1000);
			tapFor( 675, 60, 3, 50, 100, 1000);

            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);

			waitTimer(5);

            return true;
        }
    },

    // Google AdMob 官方公版全螢幕廣告頁面
    'Google_AdMob_Ad1': {
        pkg: 'com.Romanbard.Jumo', // 包名在遊戲內
        act: 'com.google.android.gms.ads.AdActivity',
        action: function() {
            console.log('偵測到 Google AdMob 官方全螢幕廣告！');
			keycode('BACK', 100); sleep(300);
            tapFor(673, 38, 1, 50, 100, 100);
            tapFor( 43, 59, 3, 50, 100, 100);
            tapFor( 43, 930, 3, 50, 100, 100);
            return true;
        }
    },

    // 
    'Google_AdMob_Ad2': {
        pkg: 'com.android.chrome', // 包名在遊戲內
        act: 'org.chromium.chrome.browser.firstrun.FirstRunActivity',
        action: function() {
            console.log('偵測到穿山甲 (Pangle) 全螢幕廣告！');
            sleep(1200); // 給桌面 1.2 秒的緩衝反應時間
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);

			waitTimer(2);
            return true;
        }
    },

    // 
    'Google_AdMob_Ad3': {
        pkg: 'com.android.chrome', // 包名在遊戲內
        act: 'org.chromium.chrome.browser.firstrun.FirstRunActivity',
        action: function() {
            console.log('偵測到 chrome browser 登入畫面！');
            sleep(1200); // 給桌面 1.2 秒的緩衝反應時間
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);
            keycode('BACK', 300); sleep(500);

			waitTimer(2);
            return true;
        }
    },

    // 
    'Google_AdMob_Ad4': {
        pkg: 'com.Romanbard.Jumo', // 包名在遊戲內
        act: 'com.bytedance.sdk.openadsdk.activity.single.TTRewardExpressVideoActivity',
        action: function() {
            console.log('偵測到 chrome browser 登入畫面！');
			keycode('BACK', 100); sleep(300);
            tapFor(673, 38, 1, 50, 100, 500);
			waitTimer(2);
            tapFor( 43, 59, 2, 50, 100, 500);
			waitTimer(2);
			keycode('BACK', 100); sleep(300);
			keycode('BACK', 100); sleep(300);
            return true;
        }
    }
};

// ==================== [ 2. 核心迭代比對功能 ] ====================
function autoCheckAndHandlePage() {
    // 1. 獲取目前最上層應用程式狀態
    var appObj = donnycurrentApp();
    if (!appObj || !appObj.packageName) return false;
    // 【核心修正】：一取得狀態，立刻把目前最上層的 App 詳細資料清清楚楚印出來！
    console.log('Top App pkg：' + appObj.packageName);
    console.log('Top App act：' + appObj.activityName);
    
    // 2. 將物件的「所有鍵名 (Keys)」轉成陣列，以便使用你最信任的 for 迴圈進行迭代
    var strategyKeys = Object.keys(pageStrategies);
    
    // 3. 用 for 迴圈逐一迭代比對
    for (var i = 0; i < strategyKeys.length; i++) {
        var key = strategyKeys[i];
        var strategy = pageStrategies[key];

        // 4. 比對包名 (Package) 是否完全相同
        if (appObj.packageName === strategy.pkg) {
            
            // 5. 比對活動頁面 (Activity) 是否包含指定特徵（使用 indexOf 進行安全模糊比對）
            if (appObj.activityName.indexOf(strategy.act) !== -1) {
                console.log('【比對成功】符合對照表：[' + key + ']');
                
				//確認在廣告畫面等待時間
				if (i > 0) {
					waitTimer(3);
					countADTimes++ ;
				}else if (i == 0){
					countADTimes = 0 ;
				}

				var chkPointColor1 = '1297FF';
				var chkPointColor2 = 'F7CC4A';
    			for (var k = 1; k < 90; k++) {
					var posChk1 = checkPointColor(0, 1276, 5, chkPointColor1);
					var posChk2 = checkPointColor(0,   25, 5, chkPointColor2);
					if (!posChk1 && !posChk2) {break;}
					sleep(1000);
					console.log('AD buttom color check:', k, 'sec');
				}

                // 執行該頁面專屬的對應動作 (Callback Function)
                var result = strategy.action();
                console.log('i:', i, ', result:', result, ', countADTimes:', countADTimes);

				if (countADTimes >=9) {
					console.log('畫面在AD列表，檢查累計9次以上，回桌面回遊戲!')
					sleep(500);
					keycode('HOME', 200); sleep(500);
					keycode('HOME', 200); sleep(3000);
    				rbm.startApp(config.PackangName, config.LaunchActivityName);
					countADTimes = 0 ;

				}

                // 執行完動作後，給畫面 2 秒穩定時間，並直接中斷退場，絕不浪費微秒
                sleep(2000);
                return i; 
            }
        }

		if (i >= strategyKeys.length - 1 ) {
			
			countADTimes++
			if (countADTimes >= 30) {
				console.log('畫面不在AD列表，檢查累計30次以上，回桌面回遊戲!')
				sleep(500);
				keycode('HOME', 200); sleep(500);
				keycode('HOME', 200); sleep(3000);
				rbm.startApp(config.PackangName, config.LaunchActivityName);
			}
		}
    }
    
    // 如果大廳正常、且不符合任何廣告/商店特徵，就回傳 false 讓主流程繼續跑
    return false;
}


////FIRST SETTING
function setFirstTimer() {   //預設值設定 - 時間相關
	DailyAD_Chk = ['', 0, 0, 1, 0, 1, 1];
	DailyAD_X = ['',  60, 300, 540,   60,  300,  540];
	DailyAD_Y = ['', 750, 750, 750, 1110, 1110, 1110];

	lastRebirthTime = 0;
	lastToUpgradeTime = 0;
	afterRebirthSW = 0;

	countADTimes = 0;
	bufferCakeChk = 1;
	bufferAttackChk = 1;
	afterDoCount = 0;


	// 1. 變數放在函式外面（設為 0 代表第一次呼叫會直接執行）
	lastBufferTime = 0; 
	INTERVAL_2_MIN = 1 * 60 * 1000; // 120,000 毫秒

	maxStageDay = 0;                  // 記錄本輪最高推進關卡
	candidateStageDay = 0;            // 【新增】暫存疑似大幅跳躍的新關卡
	lastDayProgressTime = Date.now(); // 記錄最後一次關卡往前推進的時間

}

function setFirstsetting() {  //預設值設定 - 變數值相關
	fightBoss_SW = 0;         //挑戰BOSS，每次點寶箱前檢查
	tapUpTeamLv_SW = 0;       //點隊伍等級任務(主畫面)(布林值)
	watchADgetReward = 0;     //看廣告每日獎勵
	underGroundSW = 1;        //地下城自動打開關
	getExplorationSW = 1;     //刷探索S級

	rebirthDay = 6421;        //重生日設定
	tapGodMod = 2;            //點擊模式 1:不點山神  2:點山神
	tapGodADMod = 2;          //山神獎勵 1:直接領取  2:看廣告獲取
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


			// console.log(execute('dumpsys activity activities'))
			// var result = execute('dumpsys activity activities').split('mFocusedActivity')[1].split(" ")[3].split("/");
			// var packageName = result[0];
			// var activityName = result[1];
			// return {packageName: packageName, activityName: activityName};

			// var imgchk = CheckImageTap( 15, 10, 150, 55, 0.985, 'AD_check_mark_01.png', 1, 1, 2, 2100, 2, 0);
			// console.log('imgchk:', imgchk);
			// sleep(1000)
			// continue;
			var appObj = donnycurrentApp();
			if (appObj) {
				console.log('【目前最上層應用包名】packageName: ' + appObj.packageName);
				console.log('【目前最上層活動頁面】activityName: ' + appObj.activityName);
			}

			var res = autoCheckAndHandlePage(); // 執行海關
			console.log('autoCheckAndHandlePage():', res); // 印出結果
			
			main();
			
			sleep(1000);
			console.log('n = ', n, ', CRA 腳本結束');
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
