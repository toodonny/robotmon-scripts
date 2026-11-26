importJS('RBM-0.0.3');

// ============================idlerpg=============================== //

var config = {
  appName: 'com.donny.lightaway',
  oriScreenWidth: 720, // source
  oriScreenHeight: 1280,
  oriVirtualButtonHeight: 0,
  oriResizeFactor: 1, 
  eventDelay: 50,
  imageThreshold: 1,
  imageQuality: 100,
  resizeFactor: 1, // small -> quickly
  scriptDir: 'scripts/com.donny.lightaway/images',
  scriptPath: getStoragePath() + '/scripts/com.donny.lightaway/images',
  isRunning: false,
  PackangName: 'com.appxplore.lightaway',
  LaunchActivityName: 'com.unity3d.player.UnityPlayerActivity',
//   應用:Light a Way
//   包名:com.appxplore.lightaway
//   啟動類:com.unity3d.player.UnityPlayerActivity


};
 
var rbm = new RBM(config);
rbm.init();
 
function isSameColor(c1, c2, diff) {
	if (!config.isRunning) return false;
	if (diff == undefined) diff = 20;
	if (Math.abs(c1.r - c2.r) > diff) return false;
	if (Math.abs(c1.g - c2.g) > diff) return false;
	if (Math.abs(c1.b - c2.b) > diff) return false;
	if (Math.abs(c1.a - c2.a) > diff) return false;
	return true;
}

function checkPointcolor0(intX, intY, diff, strRGB) {  //return 
	if (!config.isRunning) return false;

	checkr = parseInt(strRGB.substr(0, 2), 16) * 1;
	checkg = parseInt(strRGB.substr(2, 2), 16) * 1;
	checkb = parseInt(strRGB.substr(4, 2), 16) * 1;
	checka = 0;
	
	var img = getScreenshot();
    var getpoint = getImageColor(img, intX, intY);
	var check = isSameColor({b:checkb, g:checkg, r:checkr, a:checka}, getpoint, diff);
	releaseImage(img);
	
	return check;
}

function getPointcolor(intX, intY) {  //return 
	if (!config.isRunning) return false;
	
	var img = getScreenshotModify(intX, intY, 1, 1, 1, 1, 100);
    var getpoint = getImageColor(img, 0, 0);
	
	console.log(getpoint.r, getpoint.g, getpoint.b)
	
	getkr = getpoint.r.toString(16)
	getkb = getpoint.b.toString(16)
	getkg = getpoint.g.toString(16)
	
	console.log(getkr, getkb, getkg)
	
	getcolorHEX = getkr & getkb & getkg
	
	return getcolorHEX;
}

function checkPointcolor(intX, intY, diff, strRGB) {  //return 
	if (!config.isRunning) return false;

	checkr = parseInt(strRGB.substr(0, 2), 16) * 1;
	checkg = parseInt(strRGB.substr(2, 2), 16) * 1;
	checkb = parseInt(strRGB.substr(4, 2), 16) * 1;
	checka = 0;
	
	var img = getScreenshotModify(intX, intY, 1, 1, 1, 1, 100);
    var getpoint = getImageColor(img, 0, 0);
	var check = isSameColor({b:checkb, g:checkg, r:checkr, a:checka}, getpoint, diff);
	releaseImage(img);
	// rbm.log('orgpoint:', {b:checkb, g:checkg, r:checkr})
	// rbm.log('getpoint:', getpoint);
	return check;
}

function checkPointcolor3(intX1, intY1, diff1, strRGB1, intX2, intY2, diff2, strRGB2, intX3, intY3, diff3, strRGB3 ) {  //return 
	if (!config.isRunning) return false;

	if (checkPointcolor(intX1, intY1, diff1, strRGB1) & checkPointcolor(intX2, intY2, diff2, strRGB2) & checkPointcolor(intX3, intY3, diff3, strRGB3)) {
		var check = true;
		//console.log('3p check true');
	}
	else {
		var check =  false;
		//console.log('3p check false');
	}
	
	return check;
}

function checkPointcolorTap(intX, intY, diff, strRGB, TapX, TapY, TapTimes, Delay1, Taptype) {  //type: 0:TapX, TapY, 1:intX, intY, 2:return 
	if (!config.isRunning) return false;
	
	check = checkPointcolor(intX, intY, diff, strRGB);
	if (Taptype == 2) {return check;}                       //console.log('check:', check);

	if (check) {
		for (var i = 0; i < TapTimes; i++) {
			if (!config.isRunning) return false;
		
			if (Taptype == 0) { tap(TapX, TapY, 40); }          //console.log('Tap TapX, TapY: ', TapX, TapY)
			else if (Taptype == 1) { tap(intX, intY, 40); } 	//console.log('Tap intX, intY: ', intX, intY)
			sleep(Delay1)
		}
	}
}

function findRegionPoint(intX, intY, finX, finY, diff, strRGB, mode) {    //尋找模式 mode:  1:左上右下, 2:右上左下, 3:左下右上, 4:右下左上,
	if (!config.isRunning) return false;
	//console.log('區域找點-測試function');	
	
	origX = 0; 
	origY = 0;
	distX = finX - intX;
	distY = finY - intY;

	var Char = { 
	    'Attr':[
	        {'x1':    0, 'y1':    0, 'x2':    0, 'y2':    0, 'pX': 0, 'pY': 0 },    //
	        {'x1':origX, 'y1':origY, 'x2':distX, 'y2':distY, 'pX':+1, 'pY':+1 },    // 1:左上 -> 右下
	        {'x1':distX, 'y1':origY, 'x2':origX, 'y2':distY, 'pX':-1, 'pY':+1 },    // 2:右上 -> 左下
	        {'x1':origX, 'y1':distY, 'x2':distX, 'y2':origY, 'pX':+1, 'pY':-1 },    // 3:左下 -> 右上
	        {'x1':distX, 'y1':distY, 'x2':origX, 'y2':origY, 'pX':-1, 'pY':-1 },    // 4:右下 -> 左上
	    ], 
	}; 	

	checkr = parseInt(strRGB.substr(0, 2), 16) * 1;
	checkg = parseInt(strRGB.substr(2, 2), 16) * 1;
	checkb = parseInt(strRGB.substr(4, 2), 16) * 1;
	checka = 0;	
	
	//console.log(checkr, checkg, checkb)	
	//rbm.log(Char.Attr[mode].y1, Char.Attr[mode].y2, Char.Attr[mode].x1, Char.Attr[mode].x2, Char.Attr[mode].pY, Char.Attr[mode].pX)
	
	var img = getScreenshot();
	var cropImg = cropImage(img, intX, intY, distX + 1, distY + 1);
	
	switch(mode) {
		case 1 :
			for (var findY = Char.Attr[mode].y1; findY <= Char.Attr[mode].y2; findY = findY + Char.Attr[mode].pY){
			for (var findX = Char.Attr[mode].x1; findX <= Char.Attr[mode].x2; findX = findX + Char.Attr[mode].pX){
				if (!config.isRunning) return false;
				
				var getpoint = getImageColor(cropImg, findX, findY);
				var check = isSameColor({b:checkb, g:checkg, r:checkr, a:checka}, getpoint, diff);

				if (check) { 
					releaseImage(img); 
					releaseImage(cropImg);
					return { x:findX + intX, y:findY + intY };
				}
			}
			}
			
		case 2 :
			for (var findY = Char.Attr[mode].y1; findY <= Char.Attr[mode].y2; findY = findY + Char.Attr[mode].pY){
			for (var findX = Char.Attr[mode].x1; findX >= Char.Attr[mode].x2; findX = findX + Char.Attr[mode].pX){
				if (!config.isRunning) return false;
				
				var getpoint = getImageColor(cropImg, findX, findY);
				var check = isSameColor({b:checkb, g:checkg, r:checkr, a:checka}, getpoint, diff);

				if (check) { 
					releaseImage(img); 
					releaseImage(cropImg); 
					return { x:findX + intX, y:findY + intY };
				}
			}
			}
			
		case 3 :
			for (var findY = Char.Attr[mode].y1; findY >= Char.Attr[mode].y2; findY = findY + Char.Attr[mode].pY){
			for (var findX = Char.Attr[mode].x1; findX <= Char.Attr[mode].x2; findX = findX + Char.Attr[mode].pX){
				if (!config.isRunning) return false;
				
				var getpoint = getImageColor(cropImg, findX, findY);
				var check = isSameColor({b:checkb, g:checkg, r:checkr, a:checka}, getpoint, diff);

				if (check) { 
					releaseImage(img); 
					releaseImage(cropImg); 
					return { x:findX + intX, y:findY + intY };
				}
			}
			}
		case 4 :
			for (var findY = Char.Attr[mode].y1; findY >= Char.Attr[mode].y2; findY = findY + Char.Attr[mode].pY){
			for (var findX = Char.Attr[mode].x1; findX >= Char.Attr[mode].x2; findX = findX + Char.Attr[mode].pX){
				if (!config.isRunning) return false;
				
				var getpoint = getImageColor(cropImg, findX, findY);
				var check = isSameColor({b:checkb, g:checkg, r:checkr, a:checka}, getpoint, diff);

				if (check) { 
					releaseImage(img); 
					releaseImage(cropImg); 
					return { x:findX + intX, y:findY + intY };
				}
			}
			}	
	}
	releaseImage(img);
	releaseImage(cropImg); 
	
	return check;
}

function CheckImageTap(intX, intY, finX, finY, Siml, ImageName, TapX, TapY, TapTimes, Delay1, Taptype, mesg) {  //Taptype:  0:Tap X,Y, 1:tapImage, 2:return 
	if (!config.isRunning) return false;
	rbm.keepScreenshotPartial(intX, intY, finX, finY); // x1, y1, x2, y2
	var targetImag = rbm.imageExists(ImageName, Siml);
	var targetImg1 = rbm.findImage(ImageName, Siml);

	if (mesg == undefined) { mesg = 0; }
	if (mesg == 1) { rbm.log(ImageName + ':', targetImg1)}
	if (Taptype == 2) {	rbm.releaseScreenshot(); return targetImag; }
	
	if (!targetImag) return false;
	
	for (var i = 0; i < TapTimes; i++) {
		if (!config.isRunning) return false;
		if (targetImag) {
			if (Taptype == 0) {
				tap(TapX, TapY, 50)
				//console.log('Tap-' + TapX + ',' + TapY)
			}
			else if (Taptype == 1) {
				rbm.imageClick(ImageName, Siml)
				//console.log('Click-' + ImageName)
			}
			sleep(Delay1)
		}
	}
	rbm.releaseScreenshot();
}

function CheckImageTap2(intX, intY, finX, finY, Siml, ImageName1, ImageName2, TapX, TapY, TapTimes, Delay1, Taptype, mesg) {
	if (!config.isRunning) return false;
	
	var strFilenames = new Array('', ImageName1, ImageName2);
	
	if (mesg == undefined) { mesg = 0; }
	// if (mesg == 1) { rbm.log(ImageName + ':', targetImg1)}
	
	rbm.keepScreenshotPartial( intX, intY, finX, finY);  //x2 + x3 倍速選單圖示
	for (var i = 1; i <= 2; i++) {
		var targetImg1 = rbm.findImage(strFilenames[i], Siml);
		if (targetImg1 != undefined && mesg == 0) break;
		if (mesg == 1) rbm.log(strFilenames[i] + ':', targetImg1);
	}
	rbm.releaseScreenshot();
	
	if (Taptype == 2) {
		if (targetImg1 != undefined) return true;
		if (targetImg1 == undefined) return false;
	}	
	
	if (targetImg1 == undefined) return false;
	for (var i = 0; i < TapTimes; i++) {
		if (!config.isRunning) return false;
		if (targetImg1 != undefined && targetImg1.score >= Siml) {
			if (Taptype == 0) {tap(TapX, TapY, 50)}
			if (Taptype == 1) {tap(targetImg1.x, targetImg1.y, 60);}
			sleep(Delay1)
		}
	}	
}

function DIY_swipe(intx, inty, finax, finay, moveD, sleeptime) {
	if (!config.isRunning) return false;
	var movedistance = (finay - inty) / moveD
	
	var MoveXD = (finax - intx) / moveD
	var MoveYD = (finay - inty) / moveD
	
	tapDown(intx, inty, 50);
	for (var i = 0; i < moveD; i++) {
		if (!config.isRunning) { tapUp(intx, i, 200);  break; }
		intx = intx + MoveXD
		inty = inty + MoveYD
		moveTo(intx, inty, 8);
	}
	moveTo(finax, finay, 10)	
	tapUp(finax, finay, 10)
	if (sleeptime != undefined) sleep(sleeptime);
}

function xy_swipe(intx, inty, finax, finay, moveD) {  //坐標位移
	var movedistance = (finay - inty) / moveD
	
	tapDown(intx, inty, 200);
	
	if (finay > inty) {
		for (var i = inty; i < finay; i = i + moveD) {
			moveTo(intx, i, 10);
			if (!config.isRunning) tapUp(intx, i, 200);	break;
		}
	}
	else if (finay < inty) {
		for (var i = inty; i > finay; i = i - moveD) {
			moveTo(intx, i, 10);
			if (!config.isRunning) tapUp(intx, i, 200); break;
		}
	}
	
	moveTo(finax, finay, 250)	
	tapUp(finax, finay, 200)
	sleep(200)
}

function ScreenShottoPath(filename) {    //全畫面截圖存檔
	if (!config.isRunning) return false;

	var DateName = Math.floor(Date.now()/1000);
	var ShotFilename = filename + DateName.toString() + '.png';
	var PicSharePath = '/sdcard/Pictures/CTA';
	var Savefile = PicSharePath + '/' + ShotFilename;	
	var Shot = getScreenshot();
	saveImage(Shot, Savefile);
	releaseImage(Shot);
}

function num_Recognition(x1, y1, x2, y2, siml, numstr) {    //數字辨識-測試function
	if (!config.isRunning) return false;
	
	// console.log('數字辨識-測試function');

	var xD = x2 - x1;
	var yD = y2 - y1;

	var scriptDir = config.scriptDir;
	var scriptPath = getStoragePath() + '/' + scriptDir;
	// console.log('scriptPath:', scriptPath)

	for(var n = 0; n <= 6; n++) {
	
		var Character = { 
			'Attributes':[
				{'No':0, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':1, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':2, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':3, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':4, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':5, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':6, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':7, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':8, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':9, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':10, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':11, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':12, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':13, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':14, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':15, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':16, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':17, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':18, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':19, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':20, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':21, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':22, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':23, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':24, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':25, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':26, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':27, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':28, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':29, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':30, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''},
				{'No':31, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':32, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':33, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':34, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':35, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':36, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':37, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':38, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':39, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':40, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':41, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':42, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':43, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':44, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':45, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':46, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':47, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':48, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
				{'No':49, 'value':0, 'x':0, 'y':'', 'Rank':'', 'score':''}, 
			], 
		}; 	
		
		//抓圖辨識數字及x位置
		// rbm.keepScreenshotPartial(x1, y1, x2, y2);
		var image = getScreenshotModify(x1, y1, xD, yD, xD, yD, 100);
		var arrynum = 0
		for (var i = 0; i <= 9; i++) {
			if (!config.isRunning) return false;

			var filename = scriptPath + '/' + numstr + i + '.png';
			// console.log('filename:', filename);				
			var tImg = openImage(filename);
			
			// console.log('1 reNum:', 'findImages', numstr + i + '.png', siml);
			// var results = rbm.findImages(numstr + i + '.png', siml, 5, false, false);
			var results = findImages(image, tImg, siml, 3, true);
			if (results != ''){
				for (var index in results){
					if (!config.isRunning) return false;
					
					var result = results[index];
					// rbm.log('4 reNum:', i, numstr + i + '.png', result.x, result.y, result.score)
					
					Character.Attributes[arrynum].Value = i;
					Character.Attributes[arrynum].x = result.x;
					Character.Attributes[arrynum].y = result.y;
					Character.Attributes[arrynum].score = result.score.toFixed(5);
					
					arrynum = arrynum + 1
				}
			}
		}
		// rbm.releaseScreenshot();
		
		if (Character.Attributes[0].score == '') return -1;
		
		// console.log('reNum:', 'sort a.x < b.x');
		Character.Attributes = Character.Attributes.sort(function (a, b) {
			return a.x < b.x ? 1 : -1;
		});	
		
		// for (var i = 0; i <= 49; i++ ) {
		// 	if (Character.Attributes[i].score == '') break;
		// 	rbm.log('5 reNum:', i, Character.Attributes[i])
		// }
		
		// console.log('clear errorX');
		for (var j = 0; j < 49; j++ ) {
			var errckX1 = Character.Attributes[j].x;
			var errcksc1 = Character.Attributes[j].score;
			var errckval1 = Character.Attributes[j].value;
			// console.log('clear errorX:', i, j)

			// if (errcksc1 == '') break
			

			if (errcksc1 != '') {
				var inK = j + 1;
				for (var k = inK; k <= 48; k++) {
					var errckX2 = Character.Attributes[k].x;
					var errcksc2 = Character.Attributes[k].score;
					var errckval2 = Character.Attributes[k].value;
					
					var errckDv = Math.abs(errckX2 - errckX1);
					// console.log('j:', j, 'k:', k, 'errckDv:', errckDv, 'errckX1:', errckX1, 'errckX2:', errckX2, 'errcksc1:', errcksc1, 'errcksc2:', errcksc2)
					
					if (errckDv > 3 || errcksc2 == '') break
					
					if (errckDv <= 3) {
						if (errcksc1 > errcksc2) {var clear = k;}
						else if (errcksc1 < errcksc2) {var clear = j;}
						else if (errcksc1 == errcksc2) {
							if (errckval1 == errckval2) {
								var errfile = scriptPath + '/' + numstr + i + 'err.png';
								saveImage(image, errfile)
								var clear = k;
							}
							// console.log('clear 0:', clear, errckval1, errckval2)
						}
						// console.log('clear 1:', clear, j, k, errcksc1, errcksc2, errckval1, errckval2);
						
						Character.Attributes[clear].Value = 0;
						Character.Attributes[clear].x = 0;
						Character.Attributes[clear].y = '';
						Character.Attributes[clear].score = '';
					}
					if (Character.Attributes[j].score == '') break;				
				}
			}
			// console.log('clear 2:', clear, j, k, errcksc1, errcksc2);
			
			// if (clear == -1) {
			// 	// console.log('clear 3:', clear, errcksc1, errcksc2,', break for')
			// 	// break;
			// }
		}
		sleep(50);
	
		Character.Attributes = Character.Attributes.sort(function (a, b) {
			return a.x < b.x ? 1 : -1;
		});
		
		for (var i = 0; i <= 49; i++ ) {
			if (Character.Attributes[i].score == '') break;
			// rbm.log('6 reNum:', i, Character.Attributes[i])
		}
		
		var Resultvalue = 0;
		
		for (var l = 0; l <= 49; l++) {
			if (Character.Attributes[l].score == '') break;
			Resultvalue = Resultvalue + Character.Attributes[l].Value * Math.pow(10,l);
		}
		
		releaseImage(tImg);
		releaseImage(image);

		return Resultvalue
	}
}

function tessOCRtest(intX, intY, finX, finY) {
	
	distX = finX - intX;
	distY = finY - intY;
	
	var img = getScreenshot();
	var cropImg = cropImage(img, intX, intY, distX + 1, distY + 1);

	Text = getTextFromImage(cropImg);
	
	releaseImage(img);
	releaseImage(cropImg); 
	
	return Text;
}

function tapFor(intX, intY, taptimes, pushtime, sleeptime, delaytime){  //單點，多次連續點擊, taptimes:點擊次數, pushtime:按住時間, sleeptime:點擊間隔
	for (var i = 0; i < taptimes; i++){
		if (!config.isRunning) return false;
		
		tap(intX, intY, pushtime);
		sleep(sleeptime);
	}
	if (delaytime != undefined) { sleep(delaytime); }
}

function ScreenStopTimes(intX, intY, finX, finY, siml, str, Timer) {  //Return stop times
	if (!config.isRunning ) return false;
	if (checkScreenTimer != undefined && Date.now() < checkScreenTimer) return false;

	rbm.keepScreenshotPartial(intX, intY, finX, finY);  //關卡圖，比對是否卡關
	var targetImg = rbm.findImage( str, 0.70)
	rbm.releaseScreenshot();
	// rbm.log('targetImg: ', str, siml, targetImg)
	// if (targetImg != undefined) rbm.log('targetImg: ', str, targetImg.score.toFixed(5), '/', siml)
	
	if (targetImg == undefined || targetImg.score < siml) {
		rbm.screencrop( str, intX, intY, finX, finY)
		ScreenErrorTime1 = Date.now()
		ScreenErrorTime2 = 0;
		// console.log('畫面不同，重新抓圖, ScreenErrorTime2 = 0');
	}
	else if (targetImg.score >= siml) {
		ScreenErrorTime2 = Date.now() - ScreenErrorTime1
		console.log('畫面相似', targetImg.score.toFixed(5), '/', siml, ', ', ScreenErrorTime2/1000, 'sec');
	}
	checkScreenTimer = Date.now() + Timer * 1000
	
	return ScreenErrorTime2 / 1000
}

function usingTimeString(startTime) {
  return '循環時間：' + (Date.now() - startTime) + 'ms';
}

//==============================功能性function=====================================//

function useReturn(choiceF){          //各項回授點檢查 
	if (!config.isRunning) return false;
	//console.log('各項升級限制條件');
	
	switch (choiceF) {
		case  1: return CheckImageTap( 650,   10, 710,   70, 0.95, 'menu_icon.png', 1, 1, 1, 50, 2, 0);    return;   //右上功能圖示 OK
		case  2: 
			rbm.keepScreenshotPartial( 440, 10, 570, 70);
			var Img1 = rbm.findImage('speedx2.png', 0.90);        //檢查2倍速圖示
			var Img2 = rbm.findImage('speedx3.png', 0.90);        //檢查3倍速圖示
			rbm.releaseScreenshot();

			if(Img1 != undefined || Img2 != undefined){return true;}
			return false;

		case  3: return CheckImageTap( 310,  590, 410,  690, 0.85, 'ADbox.png', 1, 1, 1, 50, 2);             return;   //檢查寶箱看廣告  OK
		case  4: return CheckImageTap(   0,  580, 110,  820, 0.85, 'speedX2icon_3.png', 1, 1, 1, 50, 2);       return;   //2倍速選單圖示 OK
		case  5: return CheckImageTap( 220,  560, 360,  700, 0.85, 'herostore_str.png', 1, 1, 1, 50, 2, 0);     return;   //英雄商店文字
		case  6: return CheckImageTap( 220,  600, 340,  700, 0.85, 'lvupallhero2.png', 1, 1, 1, 50, 2, 0);      return;   //英雄頁面全英雄升級文字
		case  7: return 
		case  8: return CheckImageTap( 110, 1210, 310, 1280, 0.85, 'guildChaticon.png', 1, 1, 1, 50, 2);     return;   //工會聊天室圖示
		case  9: return CheckImageTap( 270,   60, 500,  375, 0.85, 'dailystr.png', 1, 1, 1, 50, 2);          return;   //每日獎勵字樣
		
		case 10: return CheckImageTap( 550,  800, 700,  880, 0.85, 'timeplaying.png', 1, 1, 1, 50, 2);       return;   //看廣告金幣(開啟)
		case 11: return CheckImageTap( 650,   20, 700,   65, 0.85, 'ADdebug1.png', 1, 1, 1, 50, 2);          return;   //廣告右上固定
		case 12: return CheckImageTap( 680,    0, 720,   33, 0.85, 'AD_XX_01.png', 1, 1, 1, 50, 2);          return;   //AD_XX_01
		
		case 13: return CheckImageTap( 270,  510, 380,  560, 0.85, 'herobookicon.png', 1, 1, 1, 50, 2);      return;   //英雄冊文字
		case 14: return CheckImageTap(  25, 1180, 160, 1280, 0.85, 'herowepon.png', 1, 1, 1, 50, 2);         return;   //英雄冊文字

		case 15: return CheckImageTap( 440,   10, 570,   70, 0.95, 'speedx3.png', 1, 1, 1, 50, 2);           return;   //檢查3倍速圖示 OK
		
		case 21: return CheckImageTap(  45,  530, 110,  590, 0.80, 'retreatBoss02.png', 1, 1, 1, 50, 2);       return;  //BOSS戰鬥，撤退鈕
		case 22: return CheckImageTap( 135,  510, 560,  560, 0.80, 'bossticks.png', 1, 1, 1, 50, 2);         return;  //地城BOSS選關(門票字樣)
		case 23: return CheckImageTap2( 220, 510, 390,  560, 0.95, 'bossticks_0.png', 'bossticks2_0.png', 1, 1, 1, 50, 2);   return;  //地城BOSS票=0
		case 24: return CheckImageTap( 480,  610, 610,  660, 0.96, 'spdongeon_0_2.png', 1, 1, 1, 50, 2, 0);       return;  //活動BOSS票=0 //地城BOSS票=0
		case 25: return CheckImageTap(  15,  510,  90,  570, 0.95, 'backarry2.png', 1, 1, 1, 50, 2);             return;  //戰鬥中退回按鈕
		
		case 26: return CheckImageTap( 640,  200, 700,  260, 0.95, 'exped_help.png', 1, 1, 1, 50, 2);        return;  //遠征問號圖示
		case 27: return CheckImageTap( 230,   10, 290,   60, 0.95, 'blitz_Bcoin.png', 1, 1, 1, 50, 2);       return;  //突襲幣圖示
		case 28: return CheckImageTap( 230,   10, 290,   60, 0.95, 'arena_Acoin.png', 1, 1, 1, 50, 2);        return;  //競技幣圖示
		
		case 29: return CheckImageTap( 120,   40, 190,   90, 0.95, 'dailySPgift.png', 1, 1, 1, 50, 2);        return;  //左上每日特別獎勵
		
		case 30: return CheckImageTap( 170, 1030, 320, 1180, 0.90, 'robotplant.png', 1, 1, 1, 50, 2);        return;  //機器人工廠字樣-底部
		case 31: return CheckImageTap( 170,  580, 320, 1180, 0.90, 'robotplant.png', 1, 1, 1, 50, 2);        return;  //機器人工廠字樣-全列表
		case 32: return CheckImageTap(  20, 1080,  85, 1180, 0.90, 'robotplantpic.png', 1, 1, 1, 50, 2);     return;  //機器人工廠圖-全列表
		case 33: return CheckImageTap(  20,  680,  85, 1180, 0.90, 'robotplantpic.png', 1, 1, 1, 50, 2);     return;  //機器人工廠圖-底部
		case 34: return CheckImageTap(   5, 1070,  55, 1190, 0.90, 'robotplantpicauto.png', 1, 1, 1, 50, 2); return;  //機器人工廠圖-底部-開自動
		
		case 40: return CheckImageTap( 330,  170, 390,  250, 0.90, 'reincarnationicon.png', 1, 1, 1, 50, 2); return;  //輪迴畫面中上圖示
		case 41: return CheckImageTap( 270,  980, 450, 1050, 0.90, 'reincarnationNG.png', 1, 1, 1, 50, 2);   return;  //未滿140關提示
		case 42: return CheckImageTap2( 60, 180, 650,  820, 0.90, 'ascending_prismicon2.png', 'ascending_goldicon2.png', 1, 1, 1, 50, 2, 1);   return;  //輪回畫面確認
		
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
		case  1: return	num_Recognition(320, 16, 395, 50, 0.85, 'num_Reco/idle_stage_num/idle_stage_num3_'); break;  //關卡數
		case  2:
			//每日地城目前票數
			rbm.keepScreenshotPartial(180, 540, 370, 570);  //Indentification Ticks
			var targetImg = rbm.findImage('num_Reco/dalydueng_num/dalyduengtick1_num_-.png', 0.90);
			rbm.releaseScreenshot();
			// if(targetImg != undefined) {rbm.log(targetImg);}
			if (targetImg != undefined && targetImg.score >= 0.90) {
				// rbm.log(9999, targetImg.x - 30, 525, targetImg.x, 545, 0.90)
				return num_Recognition(targetImg.x - 30, 540, targetImg.x, 570, 0.90, 'num_Reco/dalydueng_num/dalyduengtick1_num_');
			}		
			return -1;
			break;  //
		case  3: return num_Recognition(66, 690, 108, 704, 0.85, 'num_Reco/hero_lv_num/hero_magiclv_num_'); break;  //英雄1魔晶等級
		case  4: return num_Recognition(280, 490, 375, 540, 0.90, 'num_Reco/dalydueng_num/dalyduengtime_num_'); break;  //地牢計時
		
		case  5: 
			rbm.keepScreenshotPartial( 5,  580,  130,  1180);  //廣告金幣選單圖示
			var targetImg = rbm.findImage('ADgoldicon.png', 0.90);
			rbm.releaseScreenshot();
			
			if (targetImg != undefined && targetImg.score >= 0.90) {
				return num_Recognition(556, targetImg.y + 32, 636,  targetImg.y + 62, 0.90, 'num_Reco/goldADtime_num/goldADtime_num_');
			}		
			return -1;
			break;  //
		case  6: return num_Recognition(12, 1075, 85, 1095, 0.88, 'num_Reco/guildmedaltime_num/guildmedaltime_num_'); break;  //公會求勳章時間
		case  7: return num_Recognition(360, 19, 430, 36, 0.88, 'num_Reco/guildbosserg_num/guildbosserg_num_'); break;  //公會BOSS能量(閃電)
		case  8: return num_Recognition(35, 507, 95, 524, 0.88, 'num_Reco/guildbosserg_num/guildbosserg_num_'); break;  //f幣數量
		case  9: return ''; break;  //
		
		case 41: return num_Recognition(240, 480, 360, 510, 0.90, 'num_Reco/arena_num/arena_num_'); break;  //競技場第1位
		case 42: return num_Recognition(240, 628, 360, 658, 0.90, 'num_Reco/arena_num/arena_num_'); break;  //競技場第2位
		case 43: return num_Recognition(240, 776, 360, 806, 0.90, 'num_Reco/arena_num/arena_num_'); break;  //競技場第3位
		
	}
}
//========================lightaway===================

function seedCHKTap() {
	if (!config.isRunning) return false;

	// rbm.keepScreenshotPartial(121, 173, 190, 240);  //
	// var Img0 = rbm.findImage('seed_lookright.png', 0.93);
	// rbm.log('Img1-seed_lookright:', Img0)
	// rbm.releaseScreenshot();

	// // Img0 = undefined;

	// if (Img0 != undefined) {
	// 	tapFor(Img0.x, Img0.y, 2, 20, 100, 100);
	// 	seedTap();

	// } else {
		
		if (useReturn(1)) {

			for (var i = 1; i <= 8; i++) {
				console.log('main flow, i:', i);

				if (i % 4 == 0) {
					lumiupTap();
					getAD100();
					storefreechest();
				}

				if (i % 40 == 0) {
					littlegirllightup();
					lumiallsillLvup();
					mainskilllvup(0);
					littlegirllvup();
				}

				if (i % 8 == 0) {
					littlegirllightup();
				}

				if (i % 90 == 0) {
					mainskilluse();
					CheckImageTap(640, 90, 720, 160, 0.95, 'bufferlight_60min.png', 0, 0, 2, 100, 1, 1);
				}

				if(!useReturn(1)) {break;}
				attackTap();
				seedGo();
			}

			a = 0;

		} else {
			sleep(300);
			getbufferAD(55, 1, 1, 1, 1, 1);
			debug();
			
			a = a + 1;
			console.log('a:', a);
			if (a > 150) {
				startApp(35)
				a = 0;
			}
		}
	// }
}

function seedGo() {
	if (!config.isRunning) return false;
	
	rbm.keepScreenshotPartial(121, 173, 190, 240);  //
	var Img0 = rbm.findImage('seed_lookright.png', 0.93);
	rbm.log('Img1-seed_lookright:', Img0)
	rbm.releaseScreenshot();

	// Img0 = undefined;

	if (Img0 != undefined) {
		tapFor(Img0.x, Img0.y, 2, 20, 100, 100);
		seedTap();
	}
}

function seedTap() {
	if (!config.isRunning) return false;

	for (var i = 1; i <= 42; i++){
		if (!config.isRunning) return false;
		console.log('i:', i);

		rbm.keepScreenshotPartial(310, 470, 420, 550);  //
		var Img3 = rbm.findImage('BoxSeedCHK.png', 0.90);
		// rbm.log('Img3-BoxSeedCHK:', Img3);
		rbm.releaseScreenshot();
		if (Img3 != undefined) {break;}

		rbm.keepScreenshotPartial(105, 155, 615, 635);  //
		var Img1 = rbm.findImage('seed_lookright.png', 0.90);
		var Img2 = rbm.findImage('seed_lookleft.png', 0.90);
		// rbm.log('Img1-seed_lookright:', Img1);
		// rbm.log('Img2-seed_lookleft:', Img2);
		rbm.releaseScreenshot();

		if (Img1 != undefined) {
			tapFor(Img1.x, Img1.y, 1, 20, 10, 10);
		}
		
		if (Img2 != undefined) {	
			tapFor(Img2.x, Img2.y, 1, 20, 10, 10);
		}

		
		sleep(10)
	}
}

function attackTap() {
	if (!config.isRunning) return false;
	console.log('attack Tap!!');

	for (var j = 1; j <= 18; j++) {
		for (var i = 1; i <= 5; i++) {
			if (!config.isRunning) return false;
			var tapX = 280 - (i - 1) * 20
			var tapY = 220 + (i - 1) * 95
			tap(tapX, tapY, 10);
			sleep(10)
		}
	}

	// tapFor(250, 240, 60, 10, 25, 10);
	
	// 250 140
	// 420 210
	
}

function lumiupTap() {
	if (!config.isRunning) return false;

	var site = 2;
	var taptimes = 5;

	menuchk(2);

	rbm.keepScreenshotPartial(30, 940, 440, 1130);  //
	var Img2 = rbm.findImage('luminame_icon_mistletoe.png', 0.98);
	var Img3 = rbm.findImage('luminame_gaia.png', 0.98);
	var Img4 = rbm.findImage('luminame_life.png', 0.98);
	var Img5 = rbm.findImage('luminame_snowflake.png', 0.98);
	var Img6 = rbm.findImage('lumiskillnext_800.png', 0.991);
	// rbm.log('Img2-luminame_icon_mistletoe:', Img2);
	// rbm.log('Img3-luminame_gaia:', Img3);
	// rbm.log('Img4-luminame_life:', Img4);
	// rbm.log('Img5-luminame_snowflake:', Img5);
	// rbm.log('Img6-lumiskillnext_800:', Img6);
	rbm.releaseScreenshot();

	if (Img2 != undefined) {
		rbm.log('Img2-luminame_icon_mistletoe:', Img2);
		console.log('have luminame_icon_mistletoe');
		site = 1;
		taptimes = 5;

	} else if (Img6 != undefined && Img6.x > 390) {
		rbm.log('Img6-lumiskillnext_800:', Img6);
		if (Img5 != undefined) {
			rbm.log('Img5-luminame_snowflake:', Img5);
			console.log('have luminame_snowflake lumiskillnext_800');
			site = 3;

		}else if (Img4 != undefined) {
			rbm.log('Img4-luminame_life:', Img4);
			console.log('have luminame_life lumiskillnext_800');
			site = 3;

		}else if (Img3 != undefined) {
			rbm.log('Img3-luminame_gaia:', Img3);

			rbm.keepScreenshotPartial(140, 910, 440, 950);  //
			var Img7 = rbm.findImage('luminame_allskill_life.png', 0.995);
			rbm.log('Img7-luminame_allskill_life:', Img7);
			rbm.releaseScreenshot();
			if (Img7 != undefined){
				Img7 = rbm.findImage('luminame_allskill_life.png', 0.995);
				console.log('have luminame_life lumiallskill');
				site = 2;

			} else {
				console.log('have luminame_gaia lumiskillnext_800');
				site = 3;
				taptimes = 10;

			}
		}
	}

	console.log('site2;', site);
	tapFor(620, 1180 - 130 * (site-1), taptimes, 10, 10, 10);

	if (site > 1) {
		tapFor(370, 1200 - 130 * (site-1), taptimes, 10, 10, 10);

		var image = getScreenshotModify(510, 710, 55, 505, 55, 505, 100);
		var filename = scriptPath + '/lumilvup_!red.png';		
		var tImg = openImage(filename);
		var results = findImages(image, tImg, 0.95, 2, true);
		releaseImage(tImg);
		releaseImage(image);

		if (results != ''){
			results = results.sort(function (a, b) {
				return a.y > b.y ? 1 : -1;
			});
			
			for (var index in results){
				if (!config.isRunning) return false;
				
				var result = results[index];
				// rbm.log('4 reNum:', i, numstr + i + '.png', result.x, result.y, result.score)
				
				tapFor(510 + result.x + 10, 710 + result.y + 10, 2, 30, 30, 30);

				// DIY_swipe(695, 1190, 695, 1190 - 130 * 6, 40, 10);
				// tapFor(650, 840, 1, 10, 10, 300)

			}
		}

		rbm.keepScreenshotPartial(540, 1035, 640, 1230);  //
		var Img1 = rbm.findImage('lumilvup_+.png', 0.90);
		rbm.log('Img1-lumilvup_+:', Img1);
		rbm.releaseScreenshot();
	
		if (Img1 != undefined) {
			// DIY_swipe(695, 1190, 695, 1190 - 130 * 6, 40, 10);
			// tapFor(650, 840, 1, 10, 10, 300)
			
			fastdownswip();
			tapFor(660, Img1.y, 2, 30, 30, 50);
		}


	} else if (site == 1) {
		tapFor(370, 1200 - 130 * (site-1), taptimes, 10, 10, 10);
		tapFor(470, 1180 - 130 * (site-1), taptimes, 10, 10, 10);

	}
	
	var image = getScreenshotModify(575, 700, 80, 530, 80, 530, 100);
	var filename = scriptPath + '/lumilvup_learn.png';		
	var tImg = openImage(filename);
	var results = findImages(image, tImg, 0.95, 5, true);
	releaseImage(tImg);
	releaseImage(image);

	// rbm.log(filename);
	// rbm.log('results:', results);
	if (results != ''){

		results = results.sort(function (a, b) {
			return a.y > b.y ? 1 : -1;
		});
		
		for (var index in results){
			if (!config.isRunning) return false;
			
			var result = results[index];
			// rbm.log('4 reNum:', i, numstr + i + '.png', result.x, result.y, result.score)
			
			tapFor(575 + result.x + 10, 700 + result.y + 10, 8, 20, 80, 200);
		}
	}	
}

function lumiallsillLvup() {
	if (!config.isRunning) return false;
	if (alllumiskillup >= 1) return false;
	console.log('lumi all sill Lvup');

	rbm.keepScreenshotPartial(570, 720, 690, 1090);
	var Img7 = rbm.findImage('lumil_lvup_Bv.png', 0.95);
	var Img8 = rbm.findImage('lumil_lvup_Bw.png', 0.95);
	rbm.log('Img7-lumil_lvup_Bv:', Img7);
	rbm.log('Img8-lumil_lvup_Bw:', Img8);

	rbm.releaseScreenshot();				

	if (Img8 == undefined && Img7 == undefined) {
		return false;
	}

	rbm.log('Img8-lumil_lvup_Bv:', Img8);
	console.log('lumi all sill Lv up');

	// var scriptDir = config.scriptDir;
	// var scriptPath = getStoragePath() + '/' + scriptDir;

	fastupswip();

	var lastlumiChk = 0;
	for (var k = 1; k <= 16; k++) {	
		var image = getScreenshotModify(130, 700, 50, 510, 50, 510, 100);
		var filename = scriptPath + '/lumi_lv_icon.png';		
		var tImg = openImage(filename);
		var results = findImages(image, tImg, 0.93, 5, true);
		releaseImage(tImg);
		releaseImage(image);

		if (results != ''){

			results = results.sort(function (a, b) {
				return a.y < b.y ? 1 : -1;
			});
			
			var noupChk = 0;
			for (var index in results){
				if (!config.isRunning) return false;
				
				var result = results[index];
				// rbm.log('4 reNum:', i, numstr + i + '.png', result.x, result.y, result.score)
				
				yesuppointChk = checkPointcolor(675, 700 + result.y, 20, '919191');  //7AC800
				if (!yesuppointChk) {
					noupChk = 1;
					for (var j = 1; j <= 3; j++) {
						tapFor(620, 700 + result.y, 4, 10, 15, 20);
						tapFor(370, 700 + result.y, 5, 10, 15, 20);
						tapFor(620, 700 + result.y, 7, 10, 15, 20);
					}
				}
			}
			
				DIY_swipe(695, 1190, 695, 1190 - 129 * 4, 60, 10);
				tapFor(650, 740, 1, 10, 10, 600);
		} 
		
		rbm.keepScreenshotPartial(30, 940, 440, 1030);  //
		var Img3 = rbm.findImage('luminame_gaia.png', 0.98);
		rbm.log('Img3-luminame_gaia:', Img3);
		rbm.releaseScreenshot();

		if (Img3 != undefined) {
			lastlumiChk += 1;
			if (lastlumiChk > 1) {break;}
		}
	}

	alllumiskillup = alllumiskillup + 1;
}

function allbondunlockCHK(){
	if (!config.isRunning) return false;
	if (allbondunlockF) return false;

	menuchk(1);

	rbm.keepScreenshotPartial(50, 730, 145, 800);  //
	var Img4 = rbm.findImage('littlegirl_face.png', 0.90);
	rbm.log('Img4-littlegirl_face:', Img4);
	rbm.releaseScreenshot();

	if (Img4 != undefined) {
		lvupChk = checkPointcolor(362, 749, 20, 'AD9580'); //no Lv up:AD9580

		if (lvupChk) {
			allbondunlockF = 1;
		} else {
			allbondunlockF = 0;
		}
	}

}

function littlegirllvup() {
	if (!config.isRunning) return false;
	if (allbondunlockF) return false;

	rbm.keepScreenshotPartial(130, 940, 440, 1100);  //
	// var Img5 = rbm.findImage('luminame_crown.png', 0.90);
	var Img5 = rbm.findImage('luminame_snowflake.png', 0.98);
	var Img6 = rbm.findImage('lumiskillnext_800.png', 0.982);
	// rbm.log('Img5-luminame_crown+:', Img5);
	rbm.log('Img5-luminame_snowflake:', Img5);
	rbm.log('Img6-lumiskillnext_800+:', Img6);
	rbm.releaseScreenshot();
	if (Img5 == undefined || Img6 == undefined) {
		console.log('no luminame_crown lumiskillnext_800');
		return false;
	}

	menuchk(1);

	rbm.keepScreenshotPartial(15, 730, 145, 900);  //
	var Img4 = rbm.findImage('littlegirl_face.png', 0.90);
	var Img7 = rbm.findImage('fairyx3_icon.png', 0.90);
	rbm.log('Img4-littlegirl_face:', Img4);
	rbm.log('Img7-fairyx3_icon:', Img7);
	rbm.releaseScreenshot();
	if (Img4 == undefined && Img7 == undefined) return false;

	for (var j = 1; j <= 4; j++) {
		lvupChk = checkPointcolor(362, 749, 20, 'AD9580');
		console.log('j:', j, lvupChk);

		if (lvupChk) {
			mainskilllvup(1);
			mainskilluse();
			allbondunlockF = 1;
			return false;

		} else {
			tapFor(590, 730, 4, 30, 80, 100);
			tapFor(370, 730, 12, 30, 80, 500);
			tapFor(470, 730, 8, 30, 80, 100);

			for (var i = 1; i <= 80; i++) {
				if (!config.isRunning) return false;

				console.log('little girl lvup_i:', i);
				sleep(250);
			
				rbm.keepScreenshotPartial(470, 750, 540, 810);  //
				var Img1 = rbm.findImage('fairybond.png', 0.90);
				var Img2 = rbm.findImage('fairybond_dark.png', 0.90);
				rbm.log('Img1-fairybond+:', Img1);
				rbm.log('Img2-fairybond_dark+:', Img2);
				rbm.releaseScreenshot();
				if (Img1 != undefined) {
					tapFor(475, 775, 2, 30, 80, 100);
				} else if (Img2 == undefined) {
					break;
				}
			
				rbm.keepScreenshotPartial(340, 350, 380, 420);  //
				var Img3 = rbm.findImage('lgupbuffer_green.png', 0.90);
				rbm.log('Img3-lgupbuffer_green+:', Img3);
				rbm.releaseScreenshot();
				if (Img3 != undefined) {
					tapFor(420, 485, 2, 30, 80, 100);
					tapFor(660, 485, 2, 30, 80, 1000);
				}
			}
		}

		sleep(1000);
	}
}

function littlegirllightup() {
	if (!config.isRunning) return false;
	// return false;

	console.log('little girl light up');

	rbm.keepScreenshotPartial(610, 1150, 690, 1200);  //
	var Img9 = rbm.findImage('lumil_lvup_Di.png', 0.960);
	rbm.log('Img9-lumil_lvup_Di:', Img9);
	rbm.releaseScreenshot();				

	if (Img9 == undefined) {
		console.log('no lumil lvup Di');
		return false;
	}

	menuchk(1);

	rbm.keepScreenshotPartial(50, 730, 145, 800);  //
	var Img4 = rbm.findImage('littlegirl_face.png', 0.90);
	rbm.log('Img4-littlegirl_face:', Img4);
	rbm.releaseScreenshot();

	if (Img4 != undefined) {
		//690, 1180 2FA3F0 , lightupBTN1
		//110,  860 2FA3F0 , lightupBTN2
		//640, 1250 5DBE00 , awakenBTN

		for (var l = 1; l <= 30; l++) {
			console.log('little girl light up_l:', l);

			checkPointcolorTap(690, 1180, 20, '2FA3F0', 690, 1180, 1, 1000, 0);  //lightupBTN1
			checkPointcolorTap(110,  860, 20, '2FA3F0', 110,  860, 1, 1000, 0);  //lightupBTN2
			checkPointcolorTap(640, 1250, 20, '5DBE00', 640, 1250, 1, 1000, 0);  //awakenBTN
			sleep(1000);

			if (useReturn(1)) {
				sleep(5000);
				setFirstsetting();   //設定初值設定值
				setFirstTimer();     //設定初始時間值
				break;
			}
		}

	}

}

function mainskilllvup(s1) { //s1:1 setrun
	if (!config.isRunning) return false;
	if (allmainskillup > 1) return false;

	console.log('main skill lvup');

	if (s1 == 0) {
		rbm.keepScreenshotPartial(610, 710, 690, 1220);  //
		var Img8 = rbm.findImage('lumil_lvup_Cf.png', 0.93);
		var Img9 = rbm.findImage('lumil_lvup_Dd.png', 0.95);
		rbm.log('Img8-lumil_lvup_Cf:', Img8);
		rbm.log('Img9-lumil_lvup_Dd:', Img9);
		rbm.releaseScreenshot();				

		if (Img8 == undefined && Img9 == undefined) {
			console.log('no lumil lvup Cf or Dd');
			return false;
		}

		console.log('yes lumil lvup Dd');

	} else if (s1 == 1) {
		console.log('main skill lvup set run');

	}

	// var scriptDir = config.scriptDir;
	// var scriptPath = getStoragePath() + '/' + scriptDir;

	menuchk(3);
	sleep(300);
	DIY_swipe(715, 860, 715, 1290, 30, 100);
	DIY_swipe(715, 860, 715, 1290, 30, 600);

	for (var k = 1; k <= 2; k++) {	
		var image = getScreenshotModify(360, 710, 50, 510, 50, 510, 100);
		var filename = scriptPath + '/main_skill_lv_icon.png';		
		var tImg = openImage(filename);
		var results = findImages(image, tImg, 0.93, 5, true);
		releaseImage(tImg);
		releaseImage(image);

		if (results != ''){

			results = results.sort(function (a, b) {
				return a.y > b.y ? 1 : -1;
			});
			
			for (var index in results){
				if (!config.isRunning) return false;
				
				var result = results[index];
				// rbm.log('4 reNum:', i, numstr + i + '.png', result.x, result.y, result.score)
				
				var realY = 710 + result.y 
				var tapY = 710 + result.y + 30;
				for (var l = 1; l <= 6; l++) {
					console.log('k:', k, ', l:', l);

					nouppointChk = checkPointcolor(690, tapY, 20, '919191');  //gracy lv up
					if (nouppointChk) {break;}

					checkPointcolorTap(690, tapY, 20, '78C700', 690, tapY, 8, 40, 0);  //green lv up

					checkPointcolorTap(470, tapY, 20, '78C700', 470, tapY, 3, 40, 0);  //green lv up
					// var pinklvup = checkPointcolor(690, tapY, 20, 'F954F6');
					// if (pinklvup) {
					// 	tapFor(690, tapY, 1, 30, 50, 100);
					// } else {break;}

					checkPointcolorTap(690, tapY, 20, 'F954F6', 690, tapY, 1, 50, 0);  //pink lv up

					var bluelvupChk = checkPointcolor(640, 820, 20, '49BCF5');
					if (bluelvupChk) {
						if (realY > 830 && realY < 880) {
							tapFor(180, 640, 3, 30, 50, 80);
							tapFor(640, 820, 1, 30, 50, 80);
						} else {
							tapFor(640, 820, 1, 30, 50, 80);
						}
					}

					checkPointcolorTap(640, 820, 20, 'FC6208', 660, 410, 1, 100, 0);  //orange lv up

					sleep(100);
				}

				// yesuppointChk = checkPointcolor(690, tapY, 20, '78C700');  //green lv up
				// if (yesuppointChk) {
				// 	for (var j = 1; j <= 3; j++) {
				// 		tapFor(620, tapY, 4, 10, 15, 20);
				// 		tapFor(470, tapY, 4, 10, 15, 20);
				// 		tapFor(620, tapY, 4, 10, 15, 20);
				// 	}
				// }
			}
			
			DIY_swipe(695, 1190, 695, 1190 - 129 * 4, 110, 10);
			tapFor(650, 740, 1, 10, 10, 600);
		} 
		
		rbm.keepScreenshotPartial(30, 940, 440, 1030);  //
		var Img3 = rbm.findImage('luminame_gaia.png', 0.98);
		rbm.log('Img3-luminame_gaia:', Img3);
		rbm.releaseScreenshot();

		if (Img3 != undefined) {
			lastlumiChk += 1;
			if (lastlumiChk > 1) {break;}
		}
	}

	mainskilluse();

	allmainskillup += 1;
}

function mainskilluse() {
	if (!config.isRunning) return false;

	// menuchk(0);

	// for (var j = 1; j <= 2; j++) {
	// 	for (var i = 2; i <= 6; i++) {
	// 		var tapX = 80 + (i - 1) * 113;
	// 		var tapY = 990;

	// 		tapFor(tapX, tapY, 2, 20, 30, 30);
	// 	}
	// }

	// var scriptDir = config.scriptDir;
	// var scriptPath = getStoragePath() + '/' + scriptDir;

	menuchk(0);

	for (var k = 1; k <= 2; k++) {	
		var image = getScreenshotModify(60, 1010, 600, 20, 600, 20, 100);
		var filename = scriptPath + '/main_skill_dot_use.png';		
		var tImg = openImage(filename);
		var results = findImages(image, tImg, 0.90, 6, true);
		releaseImage(tImg);
		releaseImage(image);

		if (results != ''){
			results = results.sort(function (a, b) {
				return a.x > b.x ? 1 : -1;
			});
			
			for (var index in results){
				if (!config.isRunning) return false;
				
				var result = results[index];
				// rbm.log('4 reNum:', i, numstr + i + '.png', result.x, result.y, result.score)
				
				var tapX = 60 + result.x;
				tapFor(tapX, 990, 2, 30, 50, 50);
			}
		}
	}

	sleep(50);
}

function menuchk(p1) {
	if (!config.isRunning) return false;
	if (!useReturn(1)) return false;

	var tapX = 30 + (p1 - 1) * 150;
	var tapY = 1250;

	if (p1 == 0) {
		for (var i = 1; i <= 5; i++) {
			rbm.keepScreenshotPartial(650, 630, 700, 1230);  //
			var Img1 = rbm.findImage('mainmenu_arr_down.png', 0.98);
			var Img2 = rbm.findImage('mainmenu_arr_up.png', 0.98);
			rbm.log('Img1-mainmenu_arr_down:', Img1);
			rbm.log('Img2-mainmenu_arr_up:', Img2);
			rbm.releaseScreenshot();

			if (Img1 != undefined) {
				tapFor(675, 675, 2, 20, 30, 200);
			} else if (Img2 != useReturn) {
				return false;
			}

			sleep(100);
		}		
	}

	var pointCHK = checkPointcolor(tapX, tapY, 20, '00C71E');
	if (pointCHK) return false;

	tapFor(tapX, tapY, 2, 15, 50, 100);
	
}

function getbufferAD(adt, f1, f2, f3, f4, f5) {   //f1:seed(0:cancle 1:AD 2:Diamond), f2:Phinex(0:cancle 1:AD), f3:Hollw(0:cancle 1:AD)
	if (!config.isRunning) return false;
	console.log('get buffer AD!!');


	var adwatchChk = 0;

	rbm.keepScreenshotPartial(310, 400, 420, 580);  //
	var Img3 = rbm.findImage('BoxSeedCHK.png', 0.90);
	var Img4 = rbm.findImage('BoxPhinxCHK.png', 0.90);
	var Img5 = rbm.findImage('BoxHollweCHK.png', 0.90);
	var Img6 = rbm.findImage('BoxStartbackCHK.png', 0.90);
	var Img7 = rbm.findImage('BoxLightCHK.png', 0.90);
	// var Img8 = rbm.findImage('BoxStarCHK.png', 0.90);
	var Img8 = rbm.findImage('BoxXmasCHK.png', 0.90);

	// rbm.log('Img3-BoxSeedCHK:', Img3);
	// rbm.log('Img4-BoxPhinxCHK:', Img4);
	// rbm.log('Img5-BoxHollweCHK:', Img5);
	// rbm.log('Img6-BoxStartbackCHK:', Img6);
	// rbm.log('Img7-BoxLightCHK:', Img7);
	// rbm.log('Img8-BoxStarCHK:', Img8);
	rbm.releaseScreenshot();


	// Img5 = undefined;
                       
	if (Img3 != undefined) {
		// console.log(33333)
		if (f1 == 2) {
			colorChk = checkPointcolor(400, 720, 20, '5EBE00');  //5EBE00:green
			tapFor(480, 710, 2, 30, 100, 2000);
			if (colorChk) {
				adwatchChk = 1;
			}

		} else if (f1 == 1) {
			colorChk = checkPointcolor(400, 720, 20, '5EBE00');  //5EBE00:green
			if (colorChk) {
				tapFor(480, 710, 2, 50, 100, 2000);
				adwatchChk = 1;
			} else {
				tapFor(230, 710, 2, 30, 100, 1000);
			}

		} else if (f1 == 0) {
			tapFor(230, 710, 2, 30, 100, 1000);
		}

	} else if (Img4 != undefined) {
		console.log(44444)
		if (f2 == 1) {
			tapFor(480, 710, 2, 50, 100, 2000);
			adwatchChk = 1;
		} else if (f2 == 0) {
			tapFor(230, 710, 2, 30, 100, 1000);
		}
		
	} else if (Img5 != undefined || Img8 != undefined) {
		console.log(55555, Img5, Img8)
		rbm.keepScreenshotPartial(300, 680, 420, 750);  //
		var Img0 = rbm.findImage('Collect_BTN.png', 0.98);
		rbm.log('Img0-Collect_BTN:', Img0);
		rbm.releaseScreenshot();
	
		if (Img0 != undefined) {
			tapFor(360, Img0.y + 5, 2, 50, 100, 300);
		}else if (f3 == 1) {
			tapFor(480, 710, 2, 50, 100, 1000);
			// tapFor(480, 710, 2, 30, 150, 500);
			adwatchChk = 1;
		} else if (f3 == 0) {
			tapFor(230, 710, 2, 30, 100, 1000);
		}

	} else if (Img6 != undefined) {

		rbm.keepScreenshotPartial(210, 450, 390, 500);  //
		var Img9 = rbm.findImage('welcomeback.png', 0.90);
		rbm.log('Img9-welcomeback:', Img9);
		rbm.releaseScreenshot();
		
		if (Img9 != useReturn) {
			tapFor(300, 820, 4, 30, 150, 2000);
		} else if (f4 == 1) {
			tapFor(420, 790, 2, 50, 100, 2000);
			adwatchChk = 1;
		} else if (f4 == 0) {
			tapFor(230, 790, 2, 30, 100, 1000);
		}

	} else if (Img7 != undefined) {
		if (f5 == 1) {
			tapFor(420, 750, 2, 50, 100, 2000);
			adwatchChk = 1;
		} else if (f5 == 0) {
			tapFor(230, 790, 2, 30, 100, 1000);
		}
	}

	if (adwatchChk) {
			easyADwait(adt);
	}

}

function easyADwait(timer) {
	if (!config.isRunning) return false;
	console.log('easy AD wait!!');

	for (var i = 1; i <= timer; i++){
		if (!config.isRunning) return false;
		sleep(990);


		if (i > 8 && i % 3 == 0) {
			keycode('BACK', 1000);
		}

		if (i > 2) {
			if (useReturn(1)) {break;}
		}

		if (i > 7) {
			rbm.keepScreenshotPartial(520, 10, 710, 65);  //
			var Img0 = rbm.findImage('AD_img/AD_XX_011.png', 0.999);
			var Img1 = rbm.findImage('AD_img/AD_XX_012.png', 0.999);
			var Img2 = rbm.findImage('AD_img/AD_XX_013.png', 0.999);
			// rbm.log('Img0-AD_XX_011:', Img0);
			// rbm.log('Img1-AD_XX_012:', Img1);
			// rbm.log('Img2-AD_XX_013:', Img2);
			rbm.releaseScreenshot();
		
			if (Img0 != undefined || Img1 != undefined || Img2 != undefined) {
				tapFor(685, 35, 2, 50, 200, 2000);
				break;
			}	

			rbm.keepScreenshotPartial(300, 680, 420, 750);  //
			var Img0 = rbm.findImage('Collect_BTN.png', 0.98);
			// rbm.log('Img0-Collect_BTN:', Img0);
			rbm.releaseScreenshot();
		
			if (Img0 != undefined) {
				tapFor(360, Img0.y + 5, 2, 50, 200, 2000);
				break;
			}	

			rbm.keepScreenshotPartial(20, 50, 70, 80);  //
			var Img0 = rbm.findImage('AD_skip_icon_01.png', 0.98);
			// rbm.log('Img0-Collect_BTN:', Img0);
			rbm.releaseScreenshot();
		
			if (Img0 != undefined) {
				tapFor(45, 65, 1, 50, 100, 300);
			}				

			rbm.keepScreenshotPartial(20, 520, 700, 700);  //
			var Img0 = rbm.findImage('AD_img/AD_GOOGLE_XX_001.png', 0.999);
			// rbm.log('Img0-AD_GOOGLE_XX_001:', Img0);
			rbm.releaseScreenshot();
		
			if (Img0 != undefined) {
				tapFor(675, Img0.y + 5, 2, 50, 200, 2000);
				break;
			}	
		}

		console.log('看廣告畫面中,', i + '/' + timer, 'sec')

		if (i == timer) {
			keycode('HOME', 300); sleep(500);
			keycode('HOME', 300); sleep(1500);
			// rbm.startApp(config.PackangName,config.LaunchActivityName);
			rbm.startApp(config.PackangName,config.LaunchActivityName);
		
			sleep(3000);	
		}
	}
}

function getAD100() {
	if (!config.isRunning) return false;
	// console.log('get AD 100!!');

	rbm.keepScreenshotPartial(570, 5, 605, 35);  //
	var Img1 = rbm.findImage('achi_!.png', 0.90);
	// rbm.log('Img-achi_!:', Img1);
	rbm.releaseScreenshot();

	if (Img1 != undefined) {
		tapFor(620, 40, 1, 30, 100, 1000);

		rbm.keepScreenshotPartial(70, 340, 650, 440);  //
		var Img2 = rbm.findImage('AD100_icon.png', 0.90);
		var Img3 = rbm.findImage('AD100_Reward.png', 0.90);
		rbm.log('Img2-AD100_icon:', Img2);
		rbm.log('Img3-AD100_Reward:', Img3);
		rbm.releaseScreenshot();
	
		if(Img2 != undefined || Img3 != undefined) {
			tapFor(580, 400, 2, 30, 100, 500);
		}
	}
}

function storefreechest() {
	if (!config.isRunning) return false;

	console.log('store free chest');

	rbm.keepScreenshotPartial(5, 85, 35, 115);  //
	var Img1 = rbm.findImage('achi_!.png', 0.85);
	rbm.log('Img1-store-achi_!:', Img1);
	rbm.releaseScreenshot();

	// Img1 = 1;

	if (Img1 != undefined) {
		tapFor(40, 130, 1, 30, 100, 900);

		for (var i = 1; i <= 45; i++) {
			if (!config.isRunning) return false;

			console.log('store_i:', i);

			rbm.keepScreenshotPartial(70, 460, 240, 540);  //
			var Img2 = rbm.findImage('store_open_now.png', 0.95);
			var Img3 = rbm.findImage('store_ad-60min.png', 0.95);
			rbm.log('Img2-store_open_now:', Img2);
			rbm.log('Img3-store_ad-60min:', Img3);
			rbm.releaseScreenshot();
		
			if(Img2 != undefined || Img3 != undefined) {
				tapFor(170, 370, 1, 30, 100, 300);
			} 

			rbm.keepScreenshotPartial(335, 320, 390, 820);  //
			var Img4 = rbm.findImage('store_open_getx1.png', 0.90);
			rbm.log('Img4-store_open_getx1:', Img4);
			rbm.releaseScreenshot();
		
			if(Img4 != undefined) {
				tapFor(170, 370, 1, 30, 100, 300);
			}

			rbm.keepScreenshotPartial(305, 630, 630, 840);  //
			// var Img5 = rbm.findImage('stor_staff_str.png', 0.95);
			var Img6 = rbm.findImage('store_open_BTN.png', 0.95);
			var Img7 = rbm.findImage('store_ad60min_BTN.png', 0.95);
			var Img8 = rbm.findImage('store_wait_to_get.png', 0.95);

			// rbm.log('Img5-stor_staff_str:', Img5);
			rbm.log('Img6-store_open_BTN:', Img6);
			rbm.log('Img7-store_ad60min_BTN:', Img7);
			rbm.log('Img8-store_wait_to_get:', Img8);
			rbm.releaseScreenshot();
		

			if(Img6 != undefined) {
				tapFor(490, 755, 1, 30, 100, 200);

			} else if(Img7 != undefined) {
				tapFor(490, 755, 1, 30, 100, 200);

				for (var j = 1; j <= 15; j++) {
					if (!config.isRunning) return false;

					rbm.keepScreenshotPartial(305, 710, 420, 760);  //
					var Img9 = rbm.findImage('okay.png', 0.90);
					rbm.log('Img9-okay_str:', Img9);
					rbm.releaseScreenshot();

					if (j > 2 && Img9 == undefined) {
						keycode('HOME', 300); sleep(300);
						keycode('HOME', 300); sleep(1200);
						rbm.startApp(config.PackangName,config.LaunchActivityName);
						sleep(1500);
						
					} else if (Img9 != undefined) {
						tapFor(490, 755, 1, 30, 100, 200);
						break;
					}

					sleep(600);
				}

			} else if(Img8 != undefined) {
				keycode('BACK', 500);
				keycode('BACK', 500);
				break;
			} 

			rbm.keepScreenshotPartial(305, 710, 420, 760);  //
			var Img9 = rbm.findImage('okay.png', 0.90);
			rbm.log('Img9-okay_str:', Img9);
			rbm.releaseScreenshot();

			if (Img9 != undefined) {
				tapFor(490, 755, 1, 30, 100, 300);
			}


			sleep(300);
		}
	}
}

function startApp(Timer) {   //重啟APP
	if (!config.isRunning) return false;
	console.log('RestartApp')

	keycode('HOME', 300);
	sleep(800)
	rbm.stopApp(config.PackangName); sleep(300);
	rbm.stopApp(config.PackangName); sleep(600);
	rbm.startApp(config.PackangName,config.LaunchActivityName);
	
	var a = 0;
	for (var i = 1; i < Timer; i++) {
		if (!config.isRunning) return false;

		// debug(1);
		sleep(1000);
		ScreenErrorTime1 = Date.now()


		if (useReturn(1)) {
			a = a + 1;
			
			if ( a >= 4 ) { 
				// ScreenErrorTime1 = Date.now()
				// setFirstTimer(); 
				break; 
			}
		}
		
		console.log('Start App : ', i, 'sec');
	}	
}

function debug(){       //異常檢查檢查
	if (!config.isRunning) return false;
	

	rbm.keepScreenshotPartial(620, 10, 700, 255);  //
	var Img0 = rbm.findImage('whit_XX.png', 0.90);     //右上的叉叉
	var Img1 = rbm.findImage('black_XX.png', 0.90); //右上的叉叉
	var Img2 = rbm.findImage('red_XX.png', 0.90);   //右上的叉叉
	var Img3 = rbm.findImage('bht_XX.png', 0.90);       //右上的叉叉
	rbm.log('Img0-whit_XX:', Img0);
	rbm.log('Img1-black_XX:', Img1);
	rbm.log('Img2-red_XX:', Img2);
	rbm.log('Img3-bht_XX:', Img3);
	rbm.releaseScreenshot();

	if (Img0 != undefined) {
		tapFor(Img0.x, Img0.y, 1, 50, 100, 200);

	} else if (Img1 != undefined) {
		tapFor(Img1.x, Img1.y, 1, 50, 100, 1200);
		tapFor(635, 80, 1, 50, 100, 500);

	} else if (Img2 != undefined) {
		tapFor(Img2.x, Img2.y, 1, 50, 100, 500);

	} else if (Img3 != undefined) {
		tapFor(Img3.x, Img3.y, 1, 50, 200, 500);

	} 

	CheckImageTap(190, 600, 540, 830, 0.90, 'okay.png', 1, 1, 1, 500, 1, 0);    //
	
	CheckImageTap(450, 650, 620, 720, 0.90, 'app_stop_box.png', 570, 680, 1, 500, 0, 0);    //
	

	// CheckImageTap(620, 10, 700, 80, 0.90, 'whit_XX.png', 1, 1, 1, 200, 1, 0);    //右上的叉叉
	// CheckImageTap(620, 10, 700, 255, 0.90, 'black_XX.png', 1, 1, 1, 1200, 1, 0);    //右上的叉叉
	// CheckImageTap(620, 10, 700,120, 0.90, 'red_XX.png', 1, 1, 1, 500, 1, 0);    //右上的叉叉

	

	rbm.keepScreenshotPartial(120, 1190, 240, 1240);  //
	var Img0 = rbm.findImage('main_screen.png', 0.90);
	rbm.log('Img0-main_screen:', Img0);
	rbm.releaseScreenshot();
	if (Img0 != undefined) {
		tapFor(360, 1220, 2, 50, 200, 2000);
	}	

	rbm.keepScreenshotPartial(610, 250, 680, 330);  //
	var Img0 = rbm.findImage('rearwd_dark.png', 1.0);
	rbm.log('Img0-rearwd_dark:', Img0);
	rbm.releaseScreenshot();
	if (Img0 != undefined) {
		tapFor(615, 255, 1, 50, 200, 500);
	}	

	rbm.keepScreenshotPartial(20, 580, 700, 700);  //
	var Img0 = rbm.findImage('AD_img/AD_GOOGLE_XX_001.png', 0.999);
	rbm.log('Img0-AD_GOOGLE_XX_001:', Img0);
	rbm.releaseScreenshot();

	if (Img0 != undefined) {
		tapFor(675, Img0.y + 5, 2, 50, 200, 2000);
	}	
}

function fastupswip() {
	if (!config.isRunning) return false;
	
	DIY_swipe(695, 860, 695, 2000, 30, 100);
	DIY_swipe(695, 860, 695, 2000, 30, 100);
	DIY_swipe(695, 860, 695, 2000, 30, 600);

}

function fastdownswip() {
	if (!config.isRunning) return false;
	
	DIY_swipe(695, 1200, 695, 0, 30, 100);
	DIY_swipe(695, 1200, 695, 0, 30, 100);
	DIY_swipe(695, 1200, 695, 0, 30, 600);

}

//=============================2020.07.10 Retest================================//

// -廣告獎勵-----
function getADBox() {   //寶箱廣告觀看
	if (!config.isRunning) return false;
	//if (!useReturn(51) && !useReturn(50)) return false;
	//if (!useReturn(50)) return false;
	console.log('寶箱廣告');

	for (var i = 1; i <= 3; i++){
		if (!config.isRunning) return false;
		
		sleep(200);
		// if (useReturn(1)) {
			if (useReturn(3)) {

				if(admodeSw == 3) {
					tapFor(360, 780, 3, 30, 100, 300);
					return false;
				}

				for (var j = 1; j <= 3; j++){
					if (!config.isRunning) return false;
					//console.log(' AD box click', i, j);
					
					sleep(300);
					CheckImageTap( 310,  590, 410, 690, 0.90, 'ADbox.png', 1, 1, 1, 4000, 1, 0);
				}
			
				waitAD(adtimesetSw);

				//getADGoldTimer =  getADGoldTimer + 30 * 1000;
			}
			else {
				return false;
			}
		// }
	}
}

function getDailySPgift(Timer) {   //每日特別獎勵(左上)
	if (!config.isRunning || Date.now() < DailySPgiftTimer) {return false;}
	
	console.log('每日特別獎勵(左上)');

	for (var i = 1; i <= 3; i++){
		if (!config.isRunning) return false;
		
		sleep(200);
		// if (useReturn(1)) {
			if (useReturn(29)) {

				for (var j = 1; j <= 4; j++){
					if (!config.isRunning) return false;
					//console.log(' AD box click', i, j);
					
					sleep(300);
					CheckImageTap(120, 40, 190, 90, 0.95, 'dailySPgift.png', 1, 1, 1, 1500, 1, 0);
					CheckImageTap(460, 440, 580, 570, 0.95, 'dailySPgiftBOX.png', 365, 960, 1, 3500, 0, 0);
				}
			
				waitAD(adtimesetSw);
				DailySPgiftTimer =  Date.now() + Timer * 1000;
			}
			else {
				return false;
			}
		// }
	}
}

function getADSpeed() {  //看廣告拿2倍速 OK
	if (!config.isRunning) return false;
	if (!useReturn(51)) return false;
	//if (useReturn(2)) return false;
	console.log('檢查2倍速');
	CheckImageTap( 440, 10, 570, 70, 0.90, 'speedoff.png',    1, 1, 1, 500, 1, 0);  //加速關閉點on
	CheckImageTap( 651, 29, 687, 52, 0.85, 'upmenuclose.png', 1, 1, 1, 500, 1);  //右上功能圖示關閉

	if (useReturn(2)) {return false;}

	for (var i = 1; i <= 8; i++){
		if (!config.isRunning) return false;
		//console.log(i, useReturn(1));
		
		sleep(200);
		if (useReturn(1)) {
			var speedx2 = useReturn(2);
			var speedx3 = useReturn(15);
			
			// if (!useReturn(2)) {
			if (!speedx2 && !speedx3){

				var spdx2AD = 0;
				for (var k = 1; k <= 8; k++){
					sleep(500);

					var upADicon = CheckImageTap( 440, 10, 570, 70, 0.95, 'speedx2_up_ad_icon.png', 1, 1, 1, 1000, 2, 0);  //上方點看廣告小圖示
					var x2ADyesno = CheckImageTap( 280, 480, 420, 540, 0.95, 'speedx2_yesno_icon.png', 480, 820, 1, 2000, 2, 0);  //兩倍速看廣告 YES

					if (upADicon) {tapFor(520, 24, 1, 30, 100, 1000); spdx2AD = 1;}
					if (x2ADyesno) {tapFor(480, 820, 1, 30, 100, 3000); spdx2AD = 2;}

					if (spdx2AD == 2) {
						ADtimeout[0] = -1;
						waitAD(adtimesetSw, false);
						getADGoldTimer =  getADGoldTimer + 30 * 1000;

						if(k ==3) {
							break;
						}
					}

				}

				if (spdx2AD == 2) {break;}

				console.log('AD CD time wait!!')

				choiceMenu(5);
				DIY_swipe(480, 660, 480, 1000, 20, 2500);
				
				if (i == 1){
					DIY_swipe(480, 660, 480, 1000, 20, 2500);
				}

				var x2Y = -1;
				for (var m = 1; m <= 10; m++){
					rbm.keepScreenshotPartial( 5,  580,  130,  1200);  //x2 + x3 倍速選單圖示
					var targetImg = rbm.findImage('speedX2icon_3.png', 0.90);
					//rbm.log('speedX2icon_3:', targetImg)
					rbm.releaseScreenshot();
					
					if (targetImg != undefined && targetImg.score >= 0.90){
						if (x2Y == -1) {x2Y = targetImg.y;}
						else if (x2Y != -1 && targetImg.y == x2Y) {break;}
						else if (x2Y != -1 && targetImg.y != x2Y) {x2Y = -1;}
					}
					sleep(150);
				}
				
				if (targetImg != undefined && targetImg.score >= 0.90) {
					for (var j = 1; j <= 3; j++){
						if (!config.isRunning) return false;
						//console.log(' speedx2AD click', j);
						
						var inY = targetImg.y - 20;
						var fiY = targetImg.y + 100;

						rbm.keepScreenshotPartial(  550,  inY, 710,  fiY);  //x2 + x3 倍速選單圖示
						var Img1 = rbm.findImage('timeplaying.png', 0.90);
						var Img2 = rbm.findImage('watchAD_dark.png', 0.90);
						var Img3 = rbm.findImage('watchAD.png', 0.90);
						var Img4 = rbm.findImage('openButton.png', 0.90);
						//rbm.log('Img1-timeplaying:', Img1)
						//rbm.log('Img2-watchAD_dark:', Img2)
						//rbm.log('Img3-watchAD:', Img3)
						//rbm.log('Img4-openButton:', Img4)
						rbm.releaseScreenshot();
						if (Img1 != undefined) {
							ADtimeout[0] = -1;
							return false;

						}else if (Img2 != undefined) {
							sleep(1000);
							if ( ADtimeout[0] == -1) {
								ADtimeout[0] = Date.now();
								ADtimeout[1] = (Date.now() - ADtimeout[0])/1000
								//console.log('ADtimeout[0]:', ADtimeout[0], ', ADtimeout[1]:', ADtimeout[1]);

							}else if ( ADtimeout[1] > 80) {
								console.log('卡看廣告:', ADtimeout[1], '/80 秒，重啟app');
								startApp(180, scrShotSw);

							}else if (ADtimeout[0] > 0 && ADtimeout[1] != -1) {
								ADtimeout[1] = (Date.now() - ADtimeout[0])/1000
								console.log('ADtimeout[0]:', ADtimeout[0], ', ADtimeout[1]:', ADtimeout[1]);
							}
							return false;

						}else if (Img3 != undefined) {
							tapFor(Img3.x, Img3.y, 1, 60, 2000);
							ADtimeout[0] = -1;
							waitAD(adtimesetSw, false);
							getADGoldTimer =  getADGoldTimer + 30 * 1000;

						}else if (Img4 != undefined) {	
							tapFor(Img4.x, Img4.y, 1, 60, 2000);	
							ADtimeout[0] = -1;
							return false;
							// break;

						}

						
						sleep(200);
					}

				}else {
					DIY_swipe(480, 800, 480, 660, 40, 2500);

				}

			}else {
				return false;
			}
		}
	}
}

function getADGold(Timer) {  //看廣告拿金幣  OK
	if (!config.isRunning || Date.now() < getADGoldTimer) {return false;}
	if (!goldADSw){return false;}
	if (!useReturn(2)) {return false;}
	if (!useReturn(51)) {return false;}　　　//物品數量小G
	console.log('檢查廣告拿金幣');

	for (var i = 1; i <= 3; i++){
		if (!config.isRunning) return false;
		
		sleep(200);
		if (useReturn(1)) {
			choiceMenu(5);
			
			rbm.keepScreenshotPartial( 5,  580,  130,  1180);  //廣告金幣選單圖示
			var targetImg = rbm.findImage('ADgoldicon.png', 0.90);
			rbm.releaseScreenshot();
			
			//rbm.log('ADgoldicon:',　targetImg);
			
			if (targetImg != undefined) {
				for (var j = 1; j <= 8; j++){
					if (!config.isRunning) return false;
					//console.log(' GoldAD click', i, j);
					
					var inY = targetImg.y;
					var fiY = targetImg.y + 120;
					//console.log(550,  inY, 710,  fiY)
					var waitTimer = CheckImageTap( 550,  inY, 710,  fiY, 0.90, 'timeplaying.png', 1, 1, 1, 50, 2); //看廣告金幣(開啟)
					if (waitTimer) {
						var waitStr = recoNum(5); //
						var nexttimer = Math.floor(waitStr/100) * 60 + parseInt((waitStr % 100) / 10) * 10 + parseInt(waitStr % 10); //	
						// console.log('waitStr:', recoNum(5), ', nexttimer:', nexttimer);
						console.log('廣告金幣，下次檢查時間:', nexttimer, '秒');
						getADGoldTimer =  Date.now() + nexttimer * 1000;
						return false;
					}
					CheckImageTap2(550, inY, 710, fiY, 0.80, 'watchAD.png', 'openButton.png', 1, 1, 1, 500, 1)
					
					sleep(200);
				}
				
				waitAD(adtimesetSw);
				getADGoldTimer =  Date.now() + Timer * 1000;
			}				
			else {
				DIY_swipe(480, 800, 480, 660, 40, 1500);
			}
		}
	}
}

function waitAD(timer, speedx2) {   // 看廣告判斷機制
	if (!config.isRunning) return false;
	if (speedx2 == undefined) var speedx2 = true;
	console.log('等待廣告', 'speedx2:', speedx2);

	a = 0;
	for (var i = 1; i <= timer; i++){
		if (!config.isRunning) return false;
		

		var currApp = rbm.currentApp();
		// rbm.log(currApp);
		// console.log('currApp.activityName;', currApp.activityName);

		
		var adListQ = Object.keys(adActivity.info).length - 1;
		// console.log('adListQ:', adListQ);
		for (var k = 0; k <= adListQ; k++) {
			// console.log(k, adListQ, adActivity.info[k].activityName);
			if (currApp.activityName == adActivity.info[k].activityName){
				var activityStaut = k;
				break;
			}

			if (k == adListQ) {rbm.log(currApp);}
		}
		if (activityStaut == 1) {
			console.log(activityStaut, '在遊戲中,', i, 'sec');

			if (useReturn(3)) {return false;}

			rbm.keepScreenshotPartial(260, 500, 450, 1180);  ///點擊獲取
			var Img = rbm.findImage('getButton.png', 0.90);
			rbm.releaseScreenshot();
			if (Img != undefined && Img.score >= 0.90) {
				console.log('出現獲取鈕，點擊跳出');
				sleep(300);
				tapFor(Img.x , Img.y, 3, 60, 200);
				sleep(5000);
				return false;
			}

			CheckImageTap(280, 490, 420,  540, 0.90,  'exitgame.png', 240, 830, 1, 500, 0, 0);    //取消退出遊戲

			if (useReturn(1)) {
				a = a + 1;
				if (i < 10 && a >= 10) {console.log('選單鈕，出現10秒，異常'); return false;}
				else if (i > 10 && a >=  5) {console.log('選單鈕，出現 5秒，回到遊戲'); return false;}

				if (!speedx2 && useReturn(2)) {console.log('廣告 2倍速 完成');return false;}  //無加速變有加速判斷

				CheckImageTap(310, 600, 405, 1170, 0.90,  'OKbutton.png',   1,   1, 1, 500, 1, 0);    //確認鈕
			}else {
				a = 0;
				CheckImageTap(500,   0, 720,  530, 0.90, 'rightupXX.png',   1,   1, 1, 500, 1, 0);    //遊戲中右上的叉叉	
				CheckImageTap(100, 550, 500,  780, 0.99, 'AD_close_video_box.png',   1,   1, 1, 3500, 1, 0);    //遊戲繼續觀看廣告畫面
			}

		}else if (activityStaut == 2) {
			for (var l = 1; l <= 20; l++){
				
				console.log(l, activityStaut, '發現google store，按BACK鍵，回廣告,', i, 'sec');
				keycode('BACK', 1000);

				var activityStaut2 = -1;
				for (var k = 0; k <= adListQ; k++) {
					// console.log(k, adListQ, adActivity.info[k].activityName);
					if (currApp.activityName == adActivity.info[k].activityName){
						activityStaut2 = k;
						break;
					}

					if (k == adListQ) {rbm.log('NEW_ad_app', currApp);}
				}

				if (activityStaut2 > 2) {
					sleep(10000);
					break;
				}

				sleep(500);
			}

		}else {
			console.log(activityStaut, '看廣告畫面中,', i, 'sec');

			// if (i > 5 && i < timer) {console.log(i, 'sec');}
			if (i >= timer - 10) {
				console.log('廣告觀看計時 = ' + i, '按BACK，切廣告')
				keycode('BACK', 1000);
				sleep(1000);
			}
			// console.log('i:', i, ', timer:', timer);
			if (i >= timer) {
				console.log('廣告觀看計時 = ' + timer, '按HOME，切回遊戲')
				keycode('HOME', 200); sleep(200);
				keycode('HOME', 200); sleep(1000);
				// rbm.startApp(config.PackangName,config.LaunchActivityName);

				startApp(180, scrShotSw);
				sleep(1000);
			}

			var sizeObj = getScreenSize();
			if (sizeObj.width == 720 && i >= 15 && admodeSw == 2) {

				var stoptime1 = ScreenStopTimes( 180, 270, 590, 860, 0.999, 'checkADstop.png', 1, 1)

				var currApp = rbm.currentApp();
				if (currApp.activityName == adActivity.info[1].activityName) {
					console.log('error 廣告中錯誤, 畫面停止時間歸0!!');
					ScreenErrorTime1 = Date.now()
					ScreenErrorTime2 = 0;
					stoptime1 = 0;
					keycode('BACK', 200); sleep(400);
				}

				rbm.keepScreenshotPartial(665, 20, 718, 55);  ///檢查 >> 點擊
				for (var j = 1; j <= 12; j++){
					if (j % 2 == i % 2) {
						var n0 = 0;
						if (j >= 10){n0 = '';}
						var filename = 'AD_rr_0' + n0 + j + '.png';
						var Img = rbm.findImage(filename, 0.995);
						// rbm.log(i, j, filename, Img);
						if (Img != undefined) {
							rbm.log(filename, Img);
							break;
						}
					}
				}
				rbm.releaseScreenshot();

				if (Img != undefined || stoptime1 > 88 || i > 50) {
					rbm.log('stoptime1 > 88 || i > 45');
					tapFor(670, 84, 1, 30, 100, 4500);

					// console.log('adListQ:', adListQ);
					for (var k = 0; k <= adListQ; k++) {
						// console.log(k, adListQ, adActivity.info[k].activityName);
						
						var currApp = rbm.currentApp();
						if (currApp.activityName == adActivity.info[k].activityName){
							activityStaut = k;
							break;
						}
			
						if (k == adListQ) {rbm.log('NEW_ad_app', currApp);}
					}

					console.log('45sec activityStaut:', activityStaut);

					if (activityStaut == 2 || activityStaut == 9 || activityStaut == 10) {
						console.log(l, activityStaut, '廣告結束發現 瀏覽器，按BACK鍵，回廣告');
						keycode('BACK', 1000);
						keycode('BACK', 1000);
						keycode('BACK', 1000);

						sleep(1000);
						tapFor(690, 45, 1, 30, 100, 2500);
						console.log(l, activityStaut, '>> 正常結束廣告 tap X');
						sleep(2000);
						tapFor(690, 45, 1, 30, 100, 3000);

					}else {
						console.log(l, activityStaut, '>> 正常結束廣告 tap X');
						sleep(2000);
						tapFor(690, 45, 1, 30, 100, 3000);

					}
				}

				if (stoptime1 >= 3 || i >= 40) {		
					// console.log(i, 'sec', 'stoptime1 >= 3 || i >= 35 , press key BACK' );
					console.log('廣告結束，畫面停3秒，回遊戲');
					keycode('BACK', 200); sleep(400);
					stoptime1 = 0;
				}

				if (i == 44 && overwtADSw){ScreenShottoPath('watchAD45sec_');}

				rbm.keepScreenshotPartial(470, 690, 600, 720);  ///點繼續看AD YES NO
				var Img = rbm.findImage('AD_YESNO_01.png', 0.90);
				rbm.releaseScreenshot();
				if (Img != undefined && Img.score >= 0.90) {
					console.log('AD_YES_NO，Wait 6 sec');
					tapFor(Img.x , Img.y, 1, 60, 200);
					sleep(6000);
					stoptime1 = 0;
				}
	
				rbm.keepScreenshotPartial(650, 60, 690, 105);  ///點擊AD X
				for (var j = 1; j <= 9; j++){
					// break;
					if (j % 2 == i % 2) {
						var n0 = 0;
						if (j >= 10){n0 = '';}
						var filename = 'AD_XX_0' + n0 + j + '.png';
						var Img = rbm.findImage(filename, 0.985);
						// rbm.log(i, j, filename, Img);
						if (Img != undefined) {break;}
					}
				}
				// var Img = rbm.findImage('AD_XX_001.png', 0.90);
				rbm.releaseScreenshot();
				if (Img != undefined) {
					console.log(filename);
					tapFor(Img.x + 5, Img.y + 5, 1, 60, 200);
					sleep(1000);
				}


			}

		}

		sleep(850);
		//console.log('Wait Time: ', i, '/', timer);
	}
}

function choiceMenu(page) {  //主選單頁面  page: 1:英雄 2:村莊 3:寶物 4:挑戰 5:商店
	if (!config.isRunning) return false;
	if (!useReturn(51)) return false;
	// console.log('Choice Manu : ', page);
	
	tapFor(300, 70, 2, 50, 100, 100);

	var colorHEX = new Array( '', 'E0A85A', 'FBE194', 'FFFFFF', '2B1708', '')
	for (var i = 1; i <= 3; i++){
		if (!config.isRunning) return false;
		
		if (useReturn(1)) {
			if (page > 0) {
				var colorX = 20 + 106 * (page - 1);
				var colorY = 1210;
				// console.log('X:', colorX, ', Y:', colorY);
				var a = 0;
				for (var j = 1; j <= 10; j++){ 
					if (!config.isRunning) return false;
					// console.log('i:', i, ', j:', j, ', a:', a);
				
					checkPointcolorTap(colorX, colorY, 50, colorHEX[1], colorX+5, colorY+5, 1, 100, 0)
					if (checkPointcolor(colorX, colorY + 3, 50, colorHEX[2])) {
						a = a + 1;
						if (a >= 3) {return false }
					}
					sleep(100);
				}
			}
			else if (page == 0) {
				var colorX = 690; var colorY = 510;	var a = 0;
				for (var k = 1; k <= 10; k++){ 
					if (!config.isRunning) return false;
				
					checkPointcolorTap(colorX, colorY, 20, colorHEX[3], 0, 0, 1, 100, 1)
					if (checkPointcolor(colorX, colorY + 3, 20, colorHEX[4])) {
						a = a + 1;
						if (a >= 3) { return false }
					}
					sleep(200);
				}
			}
		}
		
		sleep(200);
	}
}

function checkScreenStop(Time1, Time2, Timer) {
	//console.log('Check Screen Stop');

	stage = recoNum(1) * 1
	if (stage == -1) {
		stage0Error = stage0Error + Timer;
		//console.log('stage == 0  stage0Error = stage0Error + Timer');
	}
	else {
		stage0Error = 0;
		//console.log('stage == 0  else');
	}
	
	stoptime[1] = ScreenStopTimes( 80, 355, 660, 450, 0.99, 'debugSCstop.png', Timer)
	if (stoptime[1] != 0) {
		// console.log('Stoptime to Resetapp = ', stoptime[1], '/', resetappTm, ', Stage 0 :', stage0Error, '/', resetappTm);
		console.log('畫面靜止:', stoptime[1], '/', resetappTm, ', 不在遊戲:', stage0Error, '/', resetappTm);
	}
	
	if ( stoptime[1] >= Time2 || stage0Error >= Time2) {
		if (stoptime[1] >= Time2) {console.log('畫面靜止', stoptime[1], '/', resetappTm, ', 重啟app');}
		if (stage0Error >= Time2) {console.log('不在遊戲中', stage0Error, '/', resetappTm, ', 重啟app');}
		startApp(180, scrShotSw);
	}
	else if ( stoptime[1] >= Time1  || stage0Error >= Time1) {
		console.log('畫面靜止30以上，按BACK');
		//setFirstTimer();
		choiceMenu(0);
		keycode('BACK', 200);
		sleep(1000);
		CheckImageTap(280, 490, 420, 540, 0.90, 'exitgame.png', 240, 830, 1, 200, 0);    //取消退出遊戲
	}

	ScreenStoptimer = Date.now() + Timer * 1000
}

function Donnylog() {
	
	
}

function main(){       //主流程
	if (!config.isRunning) return false;
	var gg = 0;	var vdxx = 12; var tapmod = tapBOXmodSw
	var bossatt = choiceMaterialboss(menuW0Sw, menuW1Sw, menuW2Sw, menuW3Sw, menuW4Sw, menuW5Sw, menuW6Sw, 1, 0);

	var stepMsg = new Array( '', '1_卡屏重啟', '2_收信日獎', '3_廣告金幣', '4_村莊升級', '5_今日挑戰', '6_打競技場', '7_英雄升級', '8_公會幫助', '9_公會勛章', '10_英雄遠征', '11_畫面停止', '12_每日地牢', '13_公會BOSS', '14_商店刷寶物', '15_寶箱廣告');
	var logMsg = new Array(0, stepMsg[1]+', '+stepMsg[2], stepMsg[3]+', '+stepMsg[4], stepMsg[5]+', '+stepMsg[6], stepMsg[7], stepMsg[8]+', '+stepMsg[9], stepMsg[10], stepMsg[11]+', '+stepMsg[12], stepMsg[13], stepMsg[14]+', '+stepMsg[15])
	mainMsg = logMsg[stepCtrl];

	// reminderMsg(240);  //求勳章時間提醒

	
	var todayNowTimeA = new Date();
	var elapsedTime = todayNowTimeA.getHours() * 60 + todayNowTimeA.getMinutes() + todayNowTimeA.getSeconds() / 60;  //經過的時間
	var remainingTime = 24 * 60 - elapsedTime;                                     //剩餘的時間
	
	// console.log(elapsedTime, remainingTime);
	// console.log('elapsedTime:', elapsedTime);
	// console.log(todayNowTimeA.getMinutes(), elapsedChkMin);

	if (todayNowTimeA.getMinutes() > elapsedChkMin) {
		console.log('elapsedTime:', elapsedTime);
		elapsedChkMin = todayNowTimeA.getMinutes();
		
	}else if (elapsedChkMin > todayNowTimeA.getMinutes()) {
		elapsedChkMin = todayNowTimeA.getMinutes();
	}

	if (elapsedTime >= 11 && elapsedTime <= 1429) {
		tapBox(vdxx, tapmod); 

	}else if (todayNowTimeA.getMinutes() > elapsedChkMin) {
		if (elapsedTime <= 10) {
			console.log('elapsedTime <= 10');
			
			if (elapsedTime > 5 && firstTimesetSw == 1) {
				console.log('run firstTimesetting');
				setFirstTimer();
				firstTimesetSw = 0;

			}else {
				console.log('elapsedTime <=10 fistTimesSw:', firstTimesetSw);

			}

		}else if (elapsedTime >= 1430) {
			console.log('elapsedTime >= 1430');
			if (firstTimesetSw == 0) {
				console.log('rest firstTimeSetting Sw');
				firstTimesetSw = 1;

			}else {
				console.log('remainingTime >=1430 fistTimesSw:', firstTimesetSw);
			}
		}

	}

	switch(stepCtrl) {
		case 1 :debug(6); upMenu(1800); getDailySPgift(3600); break;                                  //1 卡屏重啟       //2 收信日獎
		case 2 :getADGold(60); lvupVillage2(2, lvupViltimeSw); break;           //3 廣告金幣       //4 村莊升級
		case 3 :getDailyreward(900); Areafight(1800); break;                    //5 今日挑戰       //6 打競技場
		case 4 :lvupHero(lvupHerostgSw, lvupHeroDi, lvuptimeSw); break;         //7 英雄升級
		case 5 :Guildchat(900); Guildmedal(heroattribSw, herocodeSw, 1020);     //8 公會幫助       //9 公會勛章
		case 6 :Expeditions(60); break;                                         //10 英雄遠征
		case 7 :checkScreenStop(30, resetappTm, 6); DalyDungeons(bossatt, 5, failureTime, 120); break;        //11 畫面停止判斷  //12 每日地牢
		case 8 :GuildBoss(guildbosshdSw, guildbossthSw, 5, 3600); break;        //13 公會BOSS
		case 9 :artifictStore(artistoTimeSw); getADBox(); break;                //14 商店刷寶      //15 寶箱廣告
		case 10 :break;                                        
		case 11 :
		case 12 :                              
		case 13 :
		case 14 :
		case 15 :
	}
	stepCtrl = stepCtrl + 1;
	if (stepCtrl > 9){stepCtrl = 1;}


}

function setFirstTimer() {   //預設值設定
	lvupHeroTimer     = Date.now() +   60 * 1000; //tt
	lvupVillageTimer  = Date.now() +  120 * 1000; //tt
	adActivity = {
		'info':[
				{'activityName':'com.android.launcher3.Launcher','packageName':'com.ldmnq.launcher3'},  //桌面
				{'activityName':'.Main','packageName':'com.godzilab.idlerpg'},                          //遊戲中
				{'activityName':'com.google.android.finsky.activities.MainActivity','packageName':'com.android.vending'},  //廣告
				{'activityName':'com.applovin.adview.AppLovinFullscreenActivity','packageName':'com.godzilab.idlerpg'},    //廣告
				{'activityName':'com.facebook.ads.AudienceNetworkActivity','packageName':'com.godzilab.idlerpg'},          //廣告
				{'activityName':'com.adcolony.sdk.AdColonyInterstitialActivity','packageName':'com.godzilab.idlerpg'},     //廣告
				{'activityName':'com.google.android.gms.ads.AdActivity','packageName':'com.godzilab.idlerpg'},             //廣告
				{'activityName':'com.fyber.inneractive.sdk.activities.InneractiveFullscreenAdActivity','packageName':'com.godzilab.idlerpg'}, //廣告
				{'activityName':'com.unity3d.services.ads.adunit.AdUnitActivity','packageName':'com.godzilab.idlerpg'},     //廣告
				{'activityName':'.BrowserActivity','packageName':'com.android.browser'},  //瀏覽器 雷電 4.0.13
				{'activityName':'com.google.android.apps.chrome.Main','packageName':'com.android.chrome'}  //瀏覽器 雷電 4.0.27
				
		  ],
	  }


	//Light A Way factory
	allbondunlockF = 0;
	alllumiskillup = 0;
	allmainskillup = 0;

	//path set
	scriptPath = config.scriptPath;

}

function setFirstsetting() {
	lvupHeroSw    =    1;   //英雄升級開關
	lvupAllHeroSw =    0;   //使用升級所有英雄鈕
	lvupHeroDi    =    3;   //升級量級次 1:x1, 2:x10, 3:x100, 4:MAX
	lvupHerostgSw =  110;   //設定開始升級關卡
	lvupheromdSw  =    3;   //1:定時, 2:自動, 3:設定
	lvuptimeSw    =  180;   //英雄升級檢查間隔
	lvuplimitSw   =  130;   //金幣等級到達不檢查
}

function test(cycle){
	rbm.init();
	config.isRunning = true;               //腳本測試用function
	for(var n = 0; n <= cycle; n++) {
		if (!config.isRunning) return false;
		
		if (n == 0) { 
			setFirstsetting();   //設定初值設定值
			setFirstTimer();     //設定初始時間值
			// commandsetting();    //初始設定值顯示
		}
		else if (n >= 1) {
			console.log('============================================================================')
			console.log('n = ', n, ', CRA 腳本開始')

			// lumiallsillLvup();
			// mainskilllvup();

			// storefreechest();

			a = 0;
			while(config.isRunning) {seedCHKTap();}

			// sleep(50);
			// console.log('n = ', n, ', CRA 腳本結束');
		}
	}
}

function stop() {
	config.isRunning=false;
}

var global = this;
function start(settingString) {
	rbm.init();
	config.isRunning = true;
	
	var settings = JSON.parse(settingString);
	// console.log(settingString, settings);
	// for(var key in settings) {global[key] = settings[key] * 1;};
  
	// ministageSw = ministage0UI * 1 +  ministage1UI * 1 + ministage2UI * 1 + ministage3UI * 1 + ministage4UI * 1;
	// if (ministageSw <= 140) ministageSw = 140;
	// arenaFightpw = arenaFgpw1UI * 1 + arenaFgpw2UI * 1 + arenaFgpw3UI * 1 + arenaFgpw4UI * 1;

	// commandsetting();    //設定值列表
	setFirstTimer();     //設定初始值

	console.log('Crush Them All 腳本開始');	
	while(config.isRunning) {seedCHKTap(); }
} 



	
	// mainMsg = 'main 1 卡畫面與重啟APP檢查';
	// tapBox(vdxx, tapmod); 
	// debug(6);  //卡畫面與重啟APP檢查

	// mainMsg = 'main 2 每日地牢';
	// tapBox(vdxx, tapmod); 
	// DalyDungeons(bossatt, 5, failureTime, 120);   //每日地牢

	// mainMsg = 'main 3 廣告金幣';
	// tapBox(vdxx, tapmod); 
	// getADGold(60);  //廣告金幣

	// mainMsg = 'main 4 村莊升級';
	// tapBox(vdxx, tapmod); 
	// lvupVillage2(2, lvupViltimeSw);   //村莊升級

	// mainMsg = 'main 5 每日挑戰任務';
	// tapBox(vdxx, tapmod); 
	// getDailyreward(900);  

	// mainMsg = 'main 6 競技場';
	// tapBox(vdxx, tapmod); 
	// Areafight(1800);    //每日挑戰任務、競技場

	// mainMsg = 'main 7 英雄升級';
	// tapBox(vdxx, tapmod); 
	// lvupHero(lvupHerostgSw, lvupHeroDi, lvuptimeSw);  //英雄升級

	// mainMsg = 'main 8 公會幫助';
	// tapBox(vdxx, tapmod); 
	// Guildchat(900);                           //公會幫助

	// mainMsg = 'main 9 公會勛章';
	// tapBox(vdxx, tapmod); 
	// Guildmedal(heroattribSw, herocodeSw, 1020)   //公會勛章

	// mainMsg = 'main 10 遠征';
	// tapBox(vdxx, tapmod); 
	// Expeditions(60);  //遠征

	// mainMsg = 'main 11 畫面停止判斷';
	// tapBox(vdxx, tapmod); 
	// checkScreenStop(30, resetappTm, 6);

	// mainMsg = 'main 12 自動收信每日獎勵';
	// tapBox(vdxx, tapmod); 
	// upMenu(3600);  //畫面停止判斷，自動收信每日獎勵
	
	// mainMsg = 'main 13 公會BOSS';
	// tapBox(vdxx, tapmod); 
	// GuildBoss(guildbosshdSw, guildbossthSw, 5, 3600);  //公會BOSS
	
	// mainMsg = 'main 14 商店刷寶物';
	// tapBox(vdxx, tapmod); 
	// artifictStore(artistoTimeSw);  //商店刷寶物, 不自動購買

	// console.log('main 15 寶箱廣告')
	// getADBox();


	
	// var weekCal = new Date().getDay() * 1;
	// var week = weekCal % 7;
	// console.log('week:', week);

	// var timerNext = waithr * 3600 + waitmin * 60 + waitsec - maldhelpupTSw + 5;
	// if (week == 6) {
	// 	var todayNowTime = new Date();
	// 	console.log('todayNowTime:', todayNowTime);

	// 	var next2ChkTime = new Date();
	// 	next2ChkTime.setDate (next2ChkTime.getDate() + 0);
	// 	next2ChkTime.setHours (23);
	// 	next2ChkTime.setMinutes (55);
	// 	next2ChkTime.setSeconds (0);
	// 	console.log('next2ChkTime:', next2ChkTime);

	// 	var epicsAskTime = new Date();
	// 	epicsAskTime.setDate (epicsAskTime.getDate() + 1);
	// 	epicsAskTime.setHours (0);
	// 	epicsAskTime.setMinutes (30);
	// 	epicsAskTime.setSeconds (0);
	// 	console.log('epicsAskTime:', epicsAskTime);

	// 	var next2AskTime =  new Date();
	// 	next2AskTime.setDate (next2AskTime.getDate() + 0);
	// 	next2AskTime.setHours (next2AskTime.getHours() + 0);
	// 	next2AskTime.setMinutes (next2AskTime.getMinutes() + 0);
	// 	next2AskTime.setSeconds (next2AskTime.getSeconds() + totalsec + 7 * 60 * 60);
	// 	console.log('next2AskTime:', next2AskTime);

	// 	var diffAskTime = (epicsAskTime- todayNowTime)/1000;
	// 	console.log('diffAskTime:', diffAskTime);

	// 	console.log('next2AskTime - next2ChkTime:', (next2AskTime - next2ChkTime)/1000);
	// 	if(next2AskTime > next2ChkTime) {
	// 		console.log('周六，下下次求勳章結束會跨日，傳說求勳章推移');
	// 		console.log('等待時間修正(跨日+30分):', diffAskTime);
	// 		timerNext = diffAskTime;
	// 	}else {
	// 		console.log('下下次求勳，未達跨日')
	// 	}

	// }