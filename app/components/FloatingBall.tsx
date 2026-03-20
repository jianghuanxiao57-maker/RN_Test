import React, { useRef, useState } from 'react';
import { Animated, Dimensions, PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { getStoreData, setStoreData } from '@Utils/asyncStorage/asyncStorage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BALL_SIZE = 56;
const BOX_WIDTH = 115;
const BOX_HEIGHT = 42;
const OVERLAP = 50; // 重叠部分长度
const TOTAL_WIDTH = BALL_SIZE + BOX_WIDTH - OVERLAP;
const EDGE_MARGIN = 8;

interface FloatingBallProps {
    onPress?: () => void;
}

const FloatingBall: React.FC<FloatingBallProps> = ({ onPress }) => {
    const insets = useSafeAreaInsets();
    const [isLeft, setIsLeft] = useState(false);

    // 1. 初始化位置：默认在右侧
    const position = useRef(new Animated.ValueXY({
        x: SCREEN_WIDTH - TOTAL_WIDTH - EDGE_MARGIN,
        y: insets.top + EDGE_MARGIN + 60,
    })).current;

    const startTime = useRef(0);

    // useEffect(() => {
    //     const restorePosition = async () => {
    //         try {
    //             const cache = await getStoreData('xuanfu');
    //             if (!cache) return;
    //             const { x, y } = JSON.parse(cache);

    //             // 判断存储的位置是在左还是在右
    //             const toLeft = x + TOTAL_WIDTH / 2 < SCREEN_WIDTH / 2;
    //             setIsLeft(toLeft);

    //             const minY = insets.top + EDGE_MARGIN;
    //             const maxY = SCREEN_HEIGHT - BALL_SIZE - insets.bottom - EDGE_MARGIN;
    //             const safeX = toLeft ? EDGE_MARGIN : SCREEN_WIDTH - TOTAL_WIDTH - EDGE_MARGIN;
    //             const safeY = Math.min(Math.max(y, minY), maxY);

    //             position.setValue({ x: safeX, y: safeY });
    //         } catch (e) {
    //             console.log('恢复位置失败', e);
    //         }
    //     };
    //     restorePosition();
    // }, [insets.top, insets.bottom]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
            },
            onPanResponderGrant: () => {
                startTime.current = Date.now();
                position.stopAnimation();
                position.extractOffset();
            },
            onPanResponderMove: Animated.event(
                [null, { dx: position.x, dy: position.y }],
                { useNativeDriver: false }
            ),
            onPanResponderRelease: (e, gestureState) => {
                position.flattenOffset();
                const duration = Date.now() - startTime.current;
                if (Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5 && duration < 200) {
                    onPress?.();
                    return;
                }

                let finalY = (position.y as any)._value;
                const minY = insets.top + EDGE_MARGIN;
                const maxY = SCREEN_HEIGHT - BALL_SIZE - insets.bottom - EDGE_MARGIN;
                if (finalY < minY) finalY = minY;
                if (finalY > maxY) finalY = maxY;

                const currentX = (position.x as any)._value;
                const toLeft = currentX + TOTAL_WIDTH / 2 < SCREEN_WIDTH / 2;

                setIsLeft(toLeft);

                const finalX = toLeft ? EDGE_MARGIN : SCREEN_WIDTH - TOTAL_WIDTH - EDGE_MARGIN;

                Animated.spring(position, {
                    toValue: { x: finalX, y: finalY },
                    useNativeDriver: false,
                    bounciness: 8,
                    speed: 12,
                }).start(async () => {
                    // await setStoreData('xuanfu', JSON.stringify({ x: finalX, y: finalY }));
                });
            },
        })
    ).current;

    const getGlue = (glue: any) => {
        const value = Number(glue);
        if (isNaN(value)) return glue;
        if (value >= 999000) return '1M+';
        if (value >= 10000) return (value / 1000).toFixed(1) + 'K';
        return value.toString();
    };

    return (
        <Animated.View
            style={[
                styles.container,
                { transform: position.getTranslateTransform() }
            ]}
            {...panResponder.panHandlers}
        >
            <View style={[   styles.touchArea,{ flexDirection: isLeft ? 'row-reverse' : 'row' } ]}>
                {/* <Image
                    source={require('@Static/Indivdual/Goldcoin.png')}
                    style={styles.ball}
                /> */}
                {/* 余额盒子 */}
                <View style={[
                    styles.yellowBox,
                    isLeft ? { marginRight: -OVERLAP } : { marginLeft: -OVERLAP }
                ]}>
                    <View style={[
                        styles.textContainer,
                        isLeft ? { paddingRight: OVERLAP * 0.8 } : { paddingLeft: OVERLAP * 0.8 }
                    ]}>
                        <Text style={styles.BalanceTitle}>膠幣餘額</Text>
                        <Text style={styles.CoinTitle}>{getGlue(1111)}</Text>
                    </View>
                </View>

            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        zIndex: 9999,
    },
    touchArea: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    yellowBox: {
        width: BOX_WIDTH,
        height: BOX_HEIGHT,
        backgroundColor: '#ffbb00',
        borderRadius: BOX_HEIGHT / 2,
        zIndex: 0,
        justifyContent: 'center',
    },
    textContainer: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    BalanceTitle: {
        fontSize: 10,
        color: '#FFFFFF',
        opacity: 0.9,
    },
    CoinTitle: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    ball: {
        marginTop: -2,
        width: BALL_SIZE,
        height: BALL_SIZE,
        borderRadius: BALL_SIZE / 2,
        zIndex: 1,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 3,
            },
            android: {
                elevation: 6,
            },
        }),
    },
});

export default FloatingBall;