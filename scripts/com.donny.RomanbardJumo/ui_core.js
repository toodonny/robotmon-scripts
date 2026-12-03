// 頂部滑出選單偵測
$(window).on('load', function() {
  $(window).on('scroll resize', function() {
    var scrollTop = $(this).scrollTop();
    if (scrollTop < -1) {
      $('#top-bar').stop().animate({ top: "-100px" }, 800);
    } else {
      $('#top-bar').stop().animate({ top: "0px" }, 800);
    }
  }).scroll();
});

// 語言切換與儲存
function saveLocale(locale) {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem('idlerpglanguage', locale);
    location.reload();
  }
}

// 讀取記憶設定（已修復原版賦值 Bug）
function loadSettings(settings) {
  if (typeof localStorage === "undefined") return;
  var version = +localStorage.getItem('idlerpgversion');
  if (!version || VERSION != version) return;
  var settingsJSON = localStorage.getItem('idlerpgsettings');
  if (!settingsJSON) return;
  var recordSettings = JSON.parse(settingsJSON);
  if (!recordSettings) return;

  for (var i in settings) {
    for (var g in settings[i]) {
      var id = i + "_" + g;
      if (recordSettings[id] !== undefined) {
        settings[i][g].default = recordSettings[id];
      }
    }
  }
  console.log('Load settings');
}

// 儲存設定至 localStorage
function saveSettings(settings) {
  if (typeof localStorage === "undefined") return;
  var recordSettings = {};
  for (var i in settings) {
    for (var g in settings[i]) {
      var id = i + "_" + g;
      var setting = settings[i][g];
      if (typeof setting.default === "boolean") {
        recordSettings[id] = $("#setting_value_" + id).is(':checked');
      } else if (typeof setting.default === "number") {
        recordSettings[id] = +$("#setting_value_" + id).val();
      } else if (typeof setting.default === "string") {
        recordSettings[id] = $("#setting_value_" + id).val();
      }
    }
  }
  localStorage.setItem('idlerpgversion', VERSION);
  localStorage.setItem('idlerpgsettings', JSON.stringify(recordSettings));
  console.log('Save settings');
}

// 產生傳給主腳本的啟動指令
function genStartCommand(settings) {
  var settingObject = {};
  for (var i in settings) {
    for (var g in settings[i]) {
      var id = i + "_" + g;
      var setting = settings[i][g];
      if (typeof setting.default === "boolean") {
        settingObject[setting.key] = $("#setting_value_" + id).is(':checked');
      } else if (typeof setting.default === "number") {
        settingObject[setting.key] = $("#setting_value_" + id).val();
      } else if (typeof setting.default === "string") {
        settingObject[setting.key] = $("#setting_value_" + id).val();
      }
    }
  }
  return 'start(\'' + JSON.stringify(settingObject) + '\')';
}

function getTitle(setting) {
  if (typeof localStorage === "undefined") return setting.title;
  return (localStorage.getItem('idlerpglanguage') === "zh-TW") ? setting.title_zh_TW : setting.title;
}

function appendTitle(jSetting, title) {
  jSetting.append("<div class='col-xs-6'>" + title + "</div>");
}

function appendCol(jSetting, jContent) {
  var jDiv = $('<div class="pull-right"></div>');
  var jCol = $('<div class="col-xs-6"></div>');
  if (Array.isArray(jContent)) {
    for (var j in jContent) jDiv.append(jContent[j]);
  } else {
    jDiv.append(jContent);
  }
  jCol.append(jDiv);
  jSetting.append(jCol);
}

function getSwitchButton(id, checked) {
  var jLabel = $('<label class="switch pull-right"></label>');
  var jInput = $("<input id='setting_value_" + id + "' class='setting_input_value' type='checkbox' " + (checked ? 'checked' : '') + "/>");
  jInput.change(function() { saveSettings(settings); });
  jLabel.append(jInput, '<a class="slider round"></a>');
  return jLabel;
}

// 動態生成介面元件
function genSettings(jContainer, settings) {
  for (var i in settings) {
    var jGroup = $("<div class='list-group'></div>");
    for (var g in settings[i]) {
      var id = i + "_" + g;
      var setting = settings[i][g];
      var title = getTitle(setting);
      var jGroupItem = $("<div id='setting_" + id + "' class='list-group-item'></div>");
      var jSetting = $("<div class='row'></div>");

      if (typeof setting.default === "boolean") {
        appendTitle(jSetting, title);
        appendCol(jSetting, getSwitchButton(id, setting.default));
      } else if (typeof setting.default === "number") {
        var step = setting.step, max = setting.max, min = setting.min;
        var jInput = $("<input id='setting_value_" + id + "' class='setting_input_value' type='number' value='" + setting.default + "' readonly/>");
        var jBtnP = $('<button id="setting_value_p_' + id + '" class="btn btn-danger">+' + step + '</button>');
        var jBtnM = $('<button id="setting_value_m_' + id + '" class="btn btn-danger">-' + step + '</button>');

        jBtnP.click((function(inp, mn, mx, st) {
          return function() { var v = (+inp.val()) + st; inp.val(v < mx ? v : mx); saveSettings(settings); };
        })(jInput, min, max, step));

        jBtnM.click((function(inp, mn, mx, st) {
          return function() { var v = (+inp.val()) - st; inp.val(v > mn ? v : mn); saveSettings(settings); };
        })(jInput, min, max, step));

        jInput.change(function() { saveSettings(settings); });
        appendTitle(jSetting, title);
        appendCol(jSetting, [jInput, jBtnP, jBtnM]);
      } else if (typeof setting.default === "string") {
        var jInput = $("<input id='setting_value_" + id + "' class='setting_input_value' type='text' value='" + setting.default + "'/>");
        jInput.change(function() { saveSettings(settings); });
        appendTitle(jSetting, title);
        appendCol(jSetting, jInput);
      } else if (setting.buttons !== undefined) {
        var jBtns = [];
        for (var j in setting.buttons) {
          jBtns.push($('<button id="setting_value_b_' + id + '" onclick=' + setting.buttons[j].onclick + ' class="btn btn-plus">' + setting.buttons[j].title + '</button>'));
        }
        appendTitle(jSetting, title);
        appendCol(jSetting, jBtns);
      } else if (title !== undefined) {
        jSetting.append("<div class='col-xs-12'>" + title + "</div>");
      }
      jGroupItem.append(jSetting);
      jGroup.append(jGroupItem);
    }
    jContainer.append(jGroup);
  }
}

// 頁面初始化與快捷導覽綁定
$(function() {
  if (typeof APP_TITLE !== "undefined") $("#version").html(APP_TITLE);
  loadSettings(settings);
  genSettings($("#settings"), settings);

  $("#goToTop").click(function() { $('html,body').animate({ scrollTop: '0px' }, 1000); });
  var isZh = (typeof localStorage !== "undefined" && localStorage.getItem('idlerpglanguage') === "zh-TW");
  $("#goToTop").text(isZh ? "回頁面頂端" : "Go Top");

  // 自動綁定 #button_1 ~ #button_10 對應到 #setting_1_0 ~ #setting_10_0
  var topdistance = 110;
  for (var idx = 1; idx <= 10; idx++) {
    (function(n) {
      $("#button_" + n).click(function() {
        var target = $('#setting_' + n + '_0');
        if (target.length) $('html,body').animate({ scrollTop: (target.offset().top - topdistance) + 'px' }, 600);
      });
    })(idx);
  }

  $("#button_11").click(function() { if ($('#table_1_1').length) $('html,body').animate({ scrollTop: ($('#table_1_1').offset().top - 130) + 'px' }, 600); });
  $("#button_12").click(function() { if ($('#table_2_1').length) $('html,body').animate({ scrollTop: ($('#table_2_1').offset().top - 150) + 'px' }, 600); });
  $("#button_13").click(function() { if ($('#table_3_1').length) $('html,body').animate({ scrollTop: ($('#table_3_1').offset().top - 400) + 'px' }, 600); });
  $("#button_14").click(function() { $('html,body').animate({ scrollTop: '0px' }, 800); });
});

// Robotmon 播放/暫停按鈕事件
function onEvent(eventType) {
  if (eventType == 'OnPlayClick') {
    var cmd = 'execute("echo 0 > /sdcard/rm_manual_stop.txt"); ' + genStartCommand(settings);
    JavaScriptInterface.runScript(cmd);
    var pos = (typeof PLAY_XY !== "undefined") ? PLAY_XY : { x: 0, y: 112 };
    JavaScriptInterface.setXY(pos.x, pos.y);
  } else if (eventType == 'OnPauseClick') {
    JavaScriptInterface.runScript('execute("echo 1 > /sdcard/rm_manual_stop.txt"); stop();');
  }
}
