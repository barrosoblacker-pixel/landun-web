/**
 * 此文件
 * ezuikit-js 参考用 可删
 */
// import React, { Component } from "react";
// import EZUIKit from "ezuikit-js";
// import "./index.less";

// class ScreensModule extends Component {
//     constructor(props) {
//         super(props);
//         this.state = {
//             selectScreen: 1,
//             screenList: [],
//             selectDevices: [],
//         }
//     }

//     componentDidMount() {
//         const div = document.getElementById("inspection-screen-preview-screens");
//         // 简单的防抖，避免 resize 高频触发重绘
//         this._debounceResize = (callback, delay = 100) => {
//             let timeoutId;
//             return (...args) => {
//                 clearTimeout(timeoutId);
//                 timeoutId = setTimeout(() => callback.apply(this, args), delay);
//             };
//         };

//         const handleResize = this._debounceResize(() => {
//             if (document.fullscreenElement === div || document.fullscreenElement === null) {
//                 // 节流，确保播放器 resize 不被频繁调用
//                 this._throttle(() => {
//                     const { screenList } = this.state;
//                     const { screenSize = 4 } = this.props;
//                     const screen = document.getElementById("inspection-screen-preview-screens-screen-1");
//                     screenList.map(item => {
//                         if (!!item && item.player) {
//                             try {
//                                 const { rows, cols } = this.calculateGrid(Number(screenSize));
//                                 item.player.reSize(screen.parentNode.clientWidth / cols, screen.parentNode.clientHeight / rows - 4);
//                             } catch (error) { }
//                         }
//                     })
//                 }, 1000)();
//             }
//         }, 50);

//         const resizeObserver = new ResizeObserver(() => { handleResize(); });
//         if (div) {
//             resizeObserver.observe(div);
//             this.resizeObserver = resizeObserver;
//         }
//     }

//     componentWillUnmount() {
//         // 组件卸载时断开监听并销毁实例
//         if (this.resizeObserver) {
//             this.resizeObserver.disconnect();
//         }
//         // 销毁所有播放器实例，防止内存泄漏
//         this.destroyAllPlayer();
//     }

//     componentDidUpdate(prevProps) {
//         if (prevProps.screenSize !== this.props.screenSize) {
//             const { screenList, selectDevices } = this.state;
//             const { screenSize } = this.props;
//             let tmpScreenList = [...screenList];
//             let tmpSelectDevices = [...selectDevices];

//             if (prevProps.screenSize > this.props.screenSize) {
//                 tmpScreenList.map((item, index) => {
//                     if (!!item && item.player && index > screenSize - 1) {
//                         item.player.destroy();
//                         tmpScreenList[index] = undefined;
//                     }
//                 })
//                 tmpScreenList.length = screenSize;
//             } else {
//                 while (tmpScreenList.length < screenSize) {
//                     tmpScreenList.push(undefined);
//                 }
//             }
//             this.setState({ selectScreen: 1, screenList: tmpScreenList }, () => {
//                 const screen = document.getElementById("inspection-screen-preview-screens-screen-1");
//                 const { rows, cols } = this.calculateGrid(screenSize);
//                 tmpScreenList.map((item, index) => {
//                     if (!!item && !!item.player) {
//                         item.player.destroy();
//                         tmpScreenList[index] = undefined;
//                     }
//                 })
//                 tmpScreenList.map((item, index) => {
//                     const device = tmpSelectDevices[index];
//                     if (!!device) {
//                         const option = {
//                             ...device.option,
//                             width: screen.parentNode.clientWidth / cols,
//                             height: screen.parentNode.clientHeight / rows - 4,
//                         }
//                         const player = new EZUIKit.EZUIKitPlayer({ ...option });
//                         tmpScreenList[index] = { key: device.key, option, player };
//                         tmpSelectDevices[index] = tmpScreenList[index];
//                     }
//                 })
//                 this.setState({ screenList: tmpScreenList, selectDevices: tmpSelectDevices })
//             });
//         }
//     }

//     destroyAllPlayer() {
//         // 将现有 player 全部销毁，返回清空后的列表
//         const { screenList } = this.state;
//         let tmpScreenListNow = [...screenList];
//         tmpScreenListNow.map((item, index) => {
//             if (!!item && !!item.player) {
//                 item.player.destroy();
//                 tmpScreenListNow[index] = undefined;
//             }
//         });
//         this.setState({ screenList: tmpScreenListNow });
//         return tmpScreenListNow;
//     }

//     ezopenInit = (videoUrlList, videoTemplate, videoDecodingMode, callback) => {
//         if (videoUrlList && videoUrlList.length > 0) {
//             this.destroyAllPlayer();
//             setTimeout(() => {
//                 // 延迟 50ms 等待 DOM 渲染后再初始化播放器
//                 this._initPlayers(videoUrlList, videoTemplate, videoDecodingMode, callback);
//             }, 50);
//         }
//     }

//     _initPlayers = (videoUrlList, videoTemplate, videoDecodingMode, callback) => {
//         const { screenSize = 4 } = this.props;
//         let tmpScreenList = Array.from({ length: Number(screenSize) }, () => undefined);
//         const parentDOM = document.getElementById("inspection-screen-preview-screens");
//         if (!parentDOM) { callback && callback(); return; }

//         const { rows, cols } = this.calculateGrid(Number(screenSize));
//         const playerWidth = Math.floor(parentDOM.clientWidth / cols);
//         const playerHeight = Math.floor(parentDOM.clientHeight / rows) - 4;

//         videoUrlList.map((item, index) => {
//             if (!item || index >= Number(screenSize)) return;
//             let getTemplate = videoTemplate === "auto" ? (item.indexOf(".rec") > -1 ? "pcRec" : "pcLive") : videoTemplate;
//             const option = {
//                 id: "inspection-screen-preview-screens-screen-" + (index + 1) + "-player",
//                 url: item,
//                 accessToken: this.props.accessToken,
//                 width: playerWidth,
//                 height: playerHeight,
//                 template: getTemplate,
//                 decoderType: window.location.protocol == "http:" ? "v1" : (videoDecodingMode == "auto" ? "auto" : "v1"), // http 默认 v1
//                 staticPath: "XXX/v8.2.5/ezuikit_static",
//                 scaleMode: 1,
//                 env: { domain: "http://XXX.com" },
//             }
//             const player = new EZUIKit.EZUIKitPlayer({ ...option });
//             tmpScreenList[index] = { key: item + index, option, player }
//         })
//         this.setState({ screenList: tmpScreenList, selectScreen: 1, selectDevices: tmpScreenList });
//         callback && callback();
//     }

//     _throttle = (func, limit) => {
//         let lastFunc, lastRan;
//         return function () {
//             const context = this, args = arguments;
//             if (!lastRan) { func.apply(context, args); lastRan = Date.now(); }
//             else {
//                 clearTimeout(lastFunc);
//                 lastFunc = setTimeout(function () {
//                     if ((Date.now() - lastRan) >= limit) { func.apply(context, args); lastRan = Date.now(); }
//                 }, limit - (Date.now() - lastRan));
//             }
//         }
//     }

//     onScreenSelect = (selectIndex, callback = () => { }) => {
//         this.setState({ selectScreen: parseInt(selectIndex) }, () => {
//             const { selectScreen, screenList } = this.state;
//             for (let i = 0; i < this.props.screenSize; i++) {
//                 if (screenList[i] && screenList[i].player) {
//                     if (i !== selectScreen - 1) screenList[i].player.closeSound();
//                     else screenList[i].player.openSound();
//                 }
//             }
//             callback();
//         })
//     }

//     calculateGrid = (size) => {
//         if (size === 2) return { rows: 1, cols: 2 };
//         if (size === 12) return { rows: 3, cols: 4 };
//         const sqrt = Math.sqrt(size);
//         const rows = Math.ceil(sqrt);
//         const cols = Math.ceil(size / rows);
//         return { rows, cols };
//     };

//     render() {
//         const { screenList } = this.state;
//         const { screenSize = 4 } = this.props;
//         const { rows, cols } = this.calculateGrid(Number(screenSize));
//         return (
//             <div className="inspection-screen-preview-screens" id="inspection-screen-preview-screens"
//                 style={{ display: "grid", gridTemplateRows: "repeat(" + rows + ", 1fr)", gridTemplateColumns: "repeat(" + cols + ", 1fr)" }}
//                 onClick={(e) => { const arr = e.target.closest("div[id]").id.split("-"); if (arr[5]) this.onScreenSelect(arr[5]); }}
//             >
//                 {Array.from({ length: Number(screenSize) }).map((_, index) => (
//                     <div className={"inspection-screen-preview-screens-item" + (this.state.selectScreen == (index + 1) ? " select-screen" : "")}
//                         id={"inspection-screen-preview-screens-screen-" + (index + 1)} key={index}
//                         style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
//                         <div className="inspection-screen-preview-screens-item-index">{index + 1}</div>
//                         <div className="inspection-screen-preview-screens-item-tips" style={{ display: screenList[index]?.player ? "none" : "block" }}>请选择监控点</div>
//                         <div className="inspection-screen-preview-screens-item-player" id={"inspection-screen-preview-screens-screen-" + (index + 1) + "-player"}></div>
//                     </div>
//                 ))}
//             </div>
//         )
//     }
// }
// export default ScreensModule;
