import { useFocusEffect } from '@react-navigation/native';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Dimensions, PanResponder, StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, { interpolateColor, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { appContext } from '@Utils/appContext/appContext';

interface EventMaskProps {
    children: React.ReactNode; //弹窗内容
    visible: boolean; //弹窗是否显示
    MaskClos?: () => void; //关闭弹窗回调
    bcShow?: boolean; //背景色默认白色，传false则不显示背景色
    shadeClose?: boolean; //点击蒙层是否关闭弹窗
    LinesShow?: boolean; //是否显示顶部线条
    parentBgClick?: () => void; //点击背景，执行执行父级函数
    TimeStatus?: boolean; //时间弹出会ScrollView出现报错 要区分一下
}

export type EventMaskRef = {
    openModal: () => void;
    CloseModal?: () => void;
};

const EventMask = forwardRef<EventMaskRef, EventMaskProps>(({ children, visible, MaskClos, bcShow = true, shadeClose = true, LinesShow = false, TimeStatus = true, parentBgClick }, ref) => {
    // const contextValue: any = useContext(appContext);
    const windowHeight = Dimensions.get('window').height;
    const maxHeight = windowHeight * 0.95;
    //弹窗的显示状态
    const [visibleWindow, setVisibleWindow] = useState(visible);
    //关闭窗口的值
    const contentHeightRef = useRef(0);

    //弹出窗口
    const translateY = useSharedValue(windowHeight);
    //蒙层透明度
    const maskOpacity = useSharedValue(0);

    // const insets = useSafeAreaInsets();


    //挂载
    useImperativeHandle(ref, () => ({
        openModal: Open,
        CloseModal: Close,
    }));

    //弹窗的显示状态
    useEffect(() => { if (visible) Open(); }, [visible]);

    // 蒙层动画 游浅到深
    const maskStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(maskOpacity.value, [0, 1], ['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']),
    }));

    //打開弹窗
    const Open = () => {
        setVisibleWindow(true);
        maskOpacity.value = withTiming(1, { duration: 400 });
        scale.value = withTiming(1, { duration: 250, });
        opacity.value = withTiming(1, { duration: 250 });
    };
    //关闭弹窗
    const Close = () => {
        maskOpacity.value = withTiming(0, { duration: 120 });
        scale.value = withTiming(0.3, { duration: 250 });
        opacity.value = withTiming(0, { duration: 250 }, (finished) => {
            if (finished) {
                runOnJS(setVisibleWindow)(false);
                if (MaskClos) runOnJS(MaskClos)();
            }
        });
    };

    // 内容动画 平滑移动
    const scale = useSharedValue(0.3);
    const opacity = useSharedValue(0);

    useEffect(() => {
        // 出现动画
        scale.value = withTiming(1, { duration: 300 });
        opacity.value = withTiming(1, { duration: 300 });
    }, []);

    const contentStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    // PanResponder 原生手势
    const panResponder = useRef(PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 5 && Math.abs(gesture.dy) > Math.abs(gesture.dx * 2),
        onPanResponderMove: (_, gesture) => { if (gesture.dy > 0) translateY.value = gesture.dy; },
        onPanResponderRelease: (_, gesture) => {
            if (gesture.dy > 100 || gesture.vy > 0.5) runOnJS(Close)();
            else translateY.value = withSpring(0, { damping: 20, stiffness: 150 });
        },
    })).current;

    //读取自适应高度
    const onContentLayout = (e: any) => {
        const h = e.nativeEvent.layout.height;
        contentHeightRef.current = Math.min(h, maxHeight);
    };

    //手势离开页面的时候要关掉弹窗
    useFocusEffect(
        useCallback(() => {
            return () => {
                Close();
            };
        }, [])
    );

    // 处理点击背景
    const bgClick = () => {
        if (shadeClose) {
            Close()
        } else {
            if (parentBgClick && typeof parentBgClick === 'function') {
                parentBgClick();
            }
        }
    }

    return (
        <>
            {visibleWindow && (
                <View style={styles.mask}>
                    <Animated.View style={[styles.maskBg, maskStyle]}>
                        <TouchableOpacity style={styles.maskTouchable} onPress={bgClick} activeOpacity={1} />
                    </Animated.View>
                    <Animated.View
                        style={[styles.content, { backgroundColor: 'transparent', bottom: '25%' }, contentStyle]}>
                        {/* //时间弹出有问题，所以判断一下不需要ScrollView */}
                        <View style={[bcShow ? styles.Mainbox : styles.MainboxNoBg]} onLayout={onContentLayout}>
                            {LinesShow && <View style={{ width: '100%', alignItems: 'center' }}>
                                <View style={styles.Line}></View>
                            </View>}
                            {children}
                        </View>
                    </Animated.View>
                </View>
            )}
        </>
    );
}
);

const styles = StyleSheet.create({
    mask: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
        justifyContent: 'flex-end',
    },
    maskBg: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 1,
    },
    maskTouchable: {
        flex: 1,
    },
    content: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        overflow: 'hidden',
        width: '100%',
        zIndex: 2,
    },
    Line: {
        height: 4,
        backgroundColor: '#e3e3e3',
        borderRadius: 10,
        width: 72,
        marginTop: 10,
    },
    Mainbox: {
        width: '100%',
    },
    MainboxNoBg: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default EventMask;
