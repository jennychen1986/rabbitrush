gdjs.Untitled_32sceneCode = {};
gdjs.Untitled_32sceneCode.localVariables = [];
gdjs.Untitled_32sceneCode.idToCallbackMap = new Map();
gdjs.Untitled_32sceneCode.GDRabbitObjects1= [];
gdjs.Untitled_32sceneCode.GDRabbitObjects2= [];
gdjs.Untitled_32sceneCode.GDStreetBgObjects1= [];
gdjs.Untitled_32sceneCode.GDStreetBgObjects2= [];
gdjs.Untitled_32sceneCode.GDCountdownObjects1= [];
gdjs.Untitled_32sceneCode.GDCountdownObjects2= [];
gdjs.Untitled_32sceneCode.GDCookieCarObjects1= [];
gdjs.Untitled_32sceneCode.GDCookieCarObjects2= [];
gdjs.Untitled_32sceneCode.GDBtnUpObjects1= [];
gdjs.Untitled_32sceneCode.GDBtnUpObjects2= [];
gdjs.Untitled_32sceneCode.GDBtnLeftObjects1= [];
gdjs.Untitled_32sceneCode.GDBtnLeftObjects2= [];
gdjs.Untitled_32sceneCode.GDChevron_9595Arrow_9595RightObjects1= [];
gdjs.Untitled_32sceneCode.GDChevron_9595Arrow_9595RightObjects2= [];
gdjs.Untitled_32sceneCode.GDBtnRightObjects1= [];
gdjs.Untitled_32sceneCode.GDBtnRightObjects2= [];
gdjs.Untitled_32sceneCode.GDBtnDownObjects1= [];
gdjs.Untitled_32sceneCode.GDBtnDownObjects2= [];
gdjs.Untitled_32sceneCode.GDJoystick_9595BackgroundObjects1= [];
gdjs.Untitled_32sceneCode.GDJoystick_9595BackgroundObjects2= [];


gdjs.Untitled_32sceneCode.userFunc0x97c470 = function GDJSInlineCode(runtimeScene) {
"use strict";
// ==================== 1. 获取核心游戏对象 ====================
const rabbits = runtimeScene.getObjects("Rabbit");
const bgs = runtimeScene.getObjects("StreetBg"); 
const countdowns = runtimeScene.getObjects("Countdown");

// 核心对象安全检查
if (rabbits.length === 0 || bgs.length === 0 || countdowns.length === 0) {
    return;
}

const rabbit = rabbits[0];
const bg = bgs[0];
const countdown = countdowns[0];

// ==================== 2. 安全初始化游戏状态变量 ====================
if (window.gd_game_initialized === undefined) {
    window.gameStarted = false;
    window.gameOver = false;
    window.isJumping = false;
    window.jumpVelocity = 0;
    window.countdownTimer = 0;
    window.initialRabbitX = null; 
    window.initialRabbitY = null; 
    window.gd_game_initialized = true; 
}

// 记录兔子最开始的出生点坐标
if (window.initialRabbitX === null) window.initialRabbitX = rabbit.getX();
if (window.initialRabbitY === null) window.initialRabbitY = rabbit.getY();
if (window.baseY === undefined) window.baseY = rabbit.getY();

// === 📐 核心空间与严格边界计算 📐 ===
const SCREEN_WIDTH = runtimeScene.getGame().getGameResolutionWidth(); 
const SCREEN_HEIGHT = runtimeScene.getGame().getGameResolutionHeight(); 

// 🛑【严格马路结界】马路地面：控制兔子活动范围在画面下半部分 (下方 1/2)
const ROAD_TOP_Y = SCREEN_HEIGHT / 2;                           
const ROAD_BOTTOM_Y = SCREEN_HEIGHT - rabbit.getHeight();       

// 🎯 跳跃的绝对空中天花板
const MAX_HIGH_Y = ROAD_TOP_Y;                                  

const GRAVITY = 0.6;           
const MAX_RUN_SPEED = 5;       // 兔子的最大移动速度（未刹车时）

// ⚙️【核心配置】设定你的 Countdown GIF 动图时长
const COUNTDOWN_DURATION = 3.0; 

// 🛑【核心物理参数】设定目标卡死坐标 & 刹车缓冲距离 🛑
const STOP_TARGET_X = 10460;   // 🛠️ 目标坐标更新为 10460
const BRAKE_DISTANCE = 150;    // 开始触发刹车的缓冲带距离（150像素）

// ==================== 3. 核心游戏逻辑 ====================

if (window.gameOver) {
    return; 
}

// ⏳ ---- ⏱️ 倒计时严格拦截与物理锁死 ⏱️ ---- ⏳
if (!window.gameStarted) {
    window.countdownTimer += runtimeScene.getElapsedTime() / 1000;

    if (window.countdownTimer >= COUNTDOWN_DURATION) {
        window.gameStarted = true;
        countdown.hide(); 
    } else {
        rabbit.setX(window.initialRabbitX);
        rabbit.setY(window.initialRabbitY);
        window.baseY = window.initialRabbitY;

        const layer = runtimeScene.getLayer("");
        layer.setCameraX(window.initialRabbitX + SCREEN_WIDTH / 2 - 150); 
        return; 
    }
}

// ---- 🎉 倒计时完全结束，正式开跑 🎉 ----

// 1. 终点检测
if (rabbit.getX() >= (bg.getWidth() - SCREEN_WIDTH * 0.7)) { 
    window.gameOver = true;
    return;
}

// 2. 🎮 兔子键盘输入（动态减速刹车算法）
const inputManager = runtimeScene.getGame().getInputManager();
const MOVE_LEFT_KEY = 37;   
const MOVE_RIGHT_KEY = 39;  

let currentX = rabbit.getX();
let nextX = currentX;
let nextY = rabbit.getY();

// 🛑【升级版：高质量减速刹车阻尼算法】🛑
let currentSpeed = MAX_RUN_SPEED; 

if (currentX < STOP_TARGET_X) {
    const distanceLeft = STOP_TARGET_X - currentX; // 计算到墙的绝对距离
    
    if (distanceLeft <= BRAKE_DISTANCE) {
        // 进入刹车区，计算 0.0 到 1.0 的平滑基础比例
        let brakeRatio = distanceLeft / BRAKE_DISTANCE; 
        
        // 💡【核心改动】引入 Math.sqrt(brakeRatio) 形成 Ease-Out 减速曲线
        // 这样能在接近终点时让速度降得更快，产生明显的“身体前倾闷刹”质感
        currentSpeed = MAX_RUN_SPEED * Math.sqrt(brakeRatio); 
        
        // 当速度过小或已经贴近临界点时，直接抱死速度归零
        if (distanceLeft < 1.5 || currentSpeed < 0.2) currentSpeed = 0; 
    }
} else {
    currentSpeed = 0; // 越过目标点，速度死锁
}

if (inputManager.isKeyPressed(MOVE_RIGHT_KEY)) {
    nextX += currentSpeed; // 应用强阻尼减速运动
    rabbit.flipX(false); 
} else if (inputManager.isKeyPressed(MOVE_LEFT_KEY)) {
    nextX -= MAX_RUN_SPEED; // 灵活拔出：向左倒退无视任何刹车阻力，满速 5 灵活退回！
    rabbit.flipX(true);  
}

// 3. 🎮 基础马路层面的上下移动（Y轴） 
if (!window.isJumping) {
    const MOVE_UP_KEY = 38;   
    const MOVE_DOWN_KEY = 40; 

    if (inputManager.isKeyPressed(MOVE_UP_KEY)) {
        window.baseY -= 4; 
    }
    if (inputManager.isKeyPressed(MOVE_DOWN_KEY)) {
        window.baseY += 4; 
    }
    window.baseY = Math.max(ROAD_TOP_Y, Math.min(ROAD_BOTTOM_Y, window.baseY));
}

// 4. 🦘 微幅跳跃控制与物理模拟 
if (!window.isJumping && inputManager.isKeyPressed(32)) { 
    window.isJumping = true;
    window.jumpVelocity = -9; 
}

if (window.isJumping) {
    window.jumpVelocity += GRAVITY; 
    nextY = rabbit.getY() + window.jumpVelocity;
    
    if (nextY < MAX_HIGH_Y) {
        nextY = MAX_HIGH_Y;
        window.jumpVelocity = 0; 
    }
    
    if (nextY >= window.baseY) {
        nextY = window.baseY;
        window.isJumping = false;
        window.jumpVelocity = 0;
    }
} else {
    nextY = window.baseY;
}

// 5. 🎬 镜头位置提前预计算
const layer = runtimeScene.getLayer(""); 
let targetCameraX = nextX + SCREEN_WIDTH / 2 - 150;
const minCameraX = SCREEN_WIDTH / 2;
const maxCameraX = bg.getWidth() - SCREEN_WIDTH / 2;
const finalCameraX = Math.max(minCameraX, Math.min(maxCameraX, targetCameraX));
layer.setCameraX(finalCameraX);

// 🛑 6. 【终极卡死拦截器】 🛑
const screenLeftBorder = finalCameraX - SCREEN_WIDTH / 2; 
const screenRightBorder = finalCameraX + SCREEN_WIDTH / 2 - rabbit.getWidth();
const bgMaxX = bg.getWidth() - rabbit.getWidth(); 

const finalLeftBorder = Math.max(0, screenLeftBorder);
const finalRightBorder = Math.min(bgMaxX, screenRightBorder, STOP_TARGET_X);

if (nextX < finalLeftBorder) nextX = finalLeftBorder;
if (nextX > finalRightBorder) nextX = finalRightBorder;

if (nextY < ROAD_TOP_Y) nextY = ROAD_TOP_Y;
if (nextY > ROAD_BOTTOM_Y) nextY = ROAD_BOTTOM_Y;

// 🚀 写入兔子物理坐标
rabbit.setX(nextX);
rabbit.setY(nextY);

// 🔍【实体坐标二次死锁补丁】
if (rabbit.getX() > STOP_TARGET_X) {
    rabbit.setX(STOP_TARGET_X); // 二次死锁线更新为 10460
}
if (rabbit.getX() < 0) {
    rabbit.setX(0);
}
if (rabbit.getY() < ROAD_TOP_Y) {
    rabbit.setY(ROAD_TOP_Y);
}
};
gdjs.Untitled_32sceneCode.eventsList0 = function(runtimeScene) {

{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
isConditionTrue_0 = false;
isConditionTrue_0 = gdjs.evtTools.runtimeScene.sceneJustBegins(runtimeScene);
if (isConditionTrue_0) {
{gdjs.evtTools.sound.playMusic(runtimeScene, "Carrot Dash.mp3", true, 50, 1);
}
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


let isConditionTrue_0 = false;
{
}

}


{


gdjs.Untitled_32sceneCode.userFunc0x97c470(runtimeScene);

}


};

gdjs.Untitled_32sceneCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();

gdjs.Untitled_32sceneCode.GDRabbitObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDRabbitObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDStreetBgObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDStreetBgObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDCountdownObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDCountdownObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDCookieCarObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDCookieCarObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnUpObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnUpObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnLeftObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnLeftObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDChevron_9595Arrow_9595RightObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDChevron_9595Arrow_9595RightObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnRightObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnRightObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnDownObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnDownObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDJoystick_9595BackgroundObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDJoystick_9595BackgroundObjects2.length = 0;

gdjs.Untitled_32sceneCode.eventsList0(runtimeScene);
gdjs.Untitled_32sceneCode.GDRabbitObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDRabbitObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDStreetBgObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDStreetBgObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDCountdownObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDCountdownObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDCookieCarObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDCookieCarObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnUpObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnUpObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnLeftObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnLeftObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDChevron_9595Arrow_9595RightObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDChevron_9595Arrow_9595RightObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnRightObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnRightObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDBtnDownObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDBtnDownObjects2.length = 0;
gdjs.Untitled_32sceneCode.GDJoystick_9595BackgroundObjects1.length = 0;
gdjs.Untitled_32sceneCode.GDJoystick_9595BackgroundObjects2.length = 0;


return;

}

gdjs['Untitled_32sceneCode'] = gdjs.Untitled_32sceneCode;
