import { useState } from 'react';
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { GestureHandlerRootView, PanGestureHandler } from 'react-native-gesture-handler';
import Animated, { interpolate, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { NavigationState, SceneRendererProps, TabBar, TabView } from 'react-native-tab-view';
import FirstList from './FirstList';
const DRAWER_WIDTH = 180;
const EDGE_WIDTH = 150;
const screenWidth = Dimensions.get('window').width;
const THRESHOLD = 0.5; // 位移判断阈值 (50%)
const VELOCITY_THRESHOLD = 300; // 快速滑动速度阈值 (300 px/s)

export default function App() {
  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'first', title: '首页' },
    { key: 'second', title: '发现' },
    { key: 'third', title: '我的' },
  ]);
  const [swipeEnabled, setSwipeEnabled] = useState(false); // 控制 TabView 滑动

  const layout = useWindowDimensions();

  const translateX = useSharedValue(-DRAWER_WIDTH);
  const pageTranslateX = useSharedValue(0);
  const isDrawerOpen = useSharedValue(false);
  const gestureStartX = useSharedValue(-DRAWER_WIDTH);
  const currentTabIndex = useSharedValue(0);

  //抽屉拉出的内容
  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    pointerEvents: isDrawerOpen.value ? 'auto' : 'none',
  }));

  // 根据抽屉打开进度计算缩放比例
  const contentScaleStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      translateX.value,
      [-DRAWER_WIDTH, 0],
      [0, 1]
    );
    const scale = interpolate(progress, [0, 0.7, 1], [0.85, 0.94, 1.0], 'clamp');
    // 可选：内容也稍微往右偏一点，显得更自然
    const translateXContent = interpolate(progress, [0, 1], [-20, 0]);
    return {
      transform: [
        { scale },
        { translateX: translateXContent },
      ],
      opacity: interpolate(progress, [0, 0.3], [0.6, 1]), // 轻微淡入更丝滑
    };
  });


  //抽屉拉出时，TabView 内容也会相应移动然后加动画
  const pageStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      translateX.value,
      [-DRAWER_WIDTH, 0],
      [0, 1]
    );
    return {
      transform: [{ translateX: pageTranslateX.value }],

      // 1. 透明度降低（越开抽屉越“暗”）
      // opacity: interpolate(progress, [0, 1], [1, 0.5]),
    };
  });

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-DRAWER_WIDTH, 0], [0, 0.4]),
    display: translateX.value < -DRAWER_WIDTH + 5 ? 'none' : 'flex',
  }));
  const touchStartX = useSharedValue(0);
  // === Worklets (Gesture Handlers) ===
  const onGestureStart = (e: any) => {
    'worklet';
    gestureStartX.value = translateX.value;
    // 记录触摸起始位置
    touchStartX.value = e.nativeEvent.absoluteX;
  };
  const onGestureEnd = (e: any) => {
    'worklet';
    const { velocityX } = e.nativeEvent;

    const shouldOpenByPosition = translateX.value > -DRAWER_WIDTH * THRESHOLD;
    const shouldOpenByVelocity = velocityX > VELOCITY_THRESHOLD;
    const shouldCloseByVelocity = velocityX < -VELOCITY_THRESHOLD;

    let shouldOpen;

    if (shouldCloseByVelocity) {
      shouldOpen = false;
    } else if (shouldOpenByVelocity) {
      shouldOpen = true;
    } else {
      shouldOpen = shouldOpenByPosition;
    }

    const toX = shouldOpen ? 0 : -DRAWER_WIDTH;
    const toPageX = shouldOpen ? DRAWER_WIDTH : 0;

    translateX.value = withTiming(toX, { duration: 250 });
    pageTranslateX.value = withTiming(toPageX, { duration: 250 });

    if (shouldOpen) {
      runOnJS(setSwipeEnabled)(false);
    } else {
      runOnJS(setSwipeEnabled)(true);
    }
    isDrawerOpen.value = shouldOpen;
  };

  // 边缘触发打开抽屉（抽屉关闭时有效）
  const onGestureMove = (e: any) => {
    'worklet';
    // 只有在首页时处理手势
    if (currentTabIndex.value !== 0) return;

    const { translationX } = e.nativeEvent;

    let newX = gestureStartX.value + translationX;

    // 边界控制：限制在 [-DRAWER_WIDTH, 0] 之间
    newX = Math.max(-DRAWER_WIDTH, Math.min(0, newX));

    translateX.value = newX;
    pageTranslateX.value = newX + DRAWER_WIDTH;
  };

  // 抽屉本体/遮罩滑动（抽屉打开时有效，用于关闭）
  const onDrawerDrag = (e: any) => {
    'worklet';
    // 只有当抽屉打开时，才允许拖动关闭
    if (!isDrawerOpen.value) return;

    let newX = gestureStartX.value + e.nativeEvent.translationX;
    newX = Math.max(-DRAWER_WIDTH, Math.min(0, newX));

    translateX.value = newX;
    pageTranslateX.value = newX + DRAWER_WIDTH;
  };

  // 关闭抽屉
  const closeDrawer = () => {
    'worklet';
    translateX.value = withTiming(-DRAWER_WIDTH, { duration: 250 });
    pageTranslateX.value = withTiming(0, { duration: 250 });
    isDrawerOpen.value = false;
    runOnJS(setSwipeEnabled)(true);
  };

  const mockChannelList = [
    {
      name: "热门推荐",
      icon: "heartbeat",
      data: [
        { name: "今日头条", key: "1" },
        { name: "实时新闻", key: "2" },
        { name: "自选台", key: "3" },
        { name: "排行榜", key: "4" },
      ]
    },
    {
      name: "科技数码",
      icon: "desktop",
      data: [
        { name: "手机", key: "5" },
        { name: "电脑", key: "6" },
        { name: "AI人工智能", key: "7" },
      ]
    },
    {
      name: "休闲娱乐",
      icon: "glass",
      data: [
        { name: "影视", key: "8" },
        { name: "游戏", key: "9" },
        { name: "动漫", key: "10" },
        { name: "音乐", key: "11" },
      ]
    },
    {
      name: "生活百科",
      icon: "rocket",
      data: [
        { name: "美食", key: "12" },
        { name: "旅行", key: "13" },
        { name: "家居", key: "14" },
      ]
    },
    // 补齐至10条，展示滚动效果
    ...Array.from({ length: 6 }).map((_, i) => ({
      name: `其他分类 ${i + 5}`,
      icon: "gamepad",
      data: [
        { name: `频道 ${i}-1`, key: `k-${i}-1` },
        { name: `频道 ${i}-2`, key: `k-${i}-2` },
      ]
    }))
  ];

  const FirstScene = () => {
    // 创建一个 Reanimated 变量来表示 FlatList 的 PanGestureHandler 引用 (可选，用于 simultaneousHandlers)
    // const flatListRef = useRef(null); 

    return (
      <>
        {true && <GestureHandlerRootView style={{ flex: 1, backgroundColor: 'red' }}>
          {/* 1. 全屏手势：负责【打开】和【关闭】抽屉的拖动交互。 */}
          <PanGestureHandler
            onBegan={onGestureStart}
            onGestureEvent={onGestureMove}
            onEnded={onGestureEnd}

            // ⭐ 关键修正：使用静态、宽泛且规范的 activeOffsetX
            activeOffsetX={[-100, 5]}
            failOffsetY={[-10, 10]}

            // ⭐ 关键优化：只有在【首页】时才允许手势生效
            enabled={currentTabIndex.value === 0}
          >
            <Animated.View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">

              {/* 列表内容 */}
              <Animated.View style={[styles.scene, pageStyle]}>
                {/* 列表滚动和点击现在可以正常工作，因为：
                            1. 垂直滑动会被 failOffsetY 忽略。
                            2. 水平向左滑动小于 5px 的动作不会被捕获（防止点击误触）。
                        */}
                <FirstList />
              </Animated.View>

              {/* 遮罩层 (点击关闭) */}
              <Animated.View
                style={[styles.overlay, overlayStyle]}
                // 只有打开时才能点击遮罩
                pointerEvents={isDrawerOpen.value ? 'auto' : 'none'}
              >
                <Pressable style={StyleSheet.absoluteFill} onPress={() => runOnJS(closeDrawer)()} />
              </Animated.View>

            </Animated.View>
          </PanGestureHandler>

          {/* 抽屉本体：保持不变，它由上面的 PanGestureHandler 驱动位移。*/}
          <Animated.View
            style={[styles.drawer, drawerStyle]}
            // ✨ 修改点 1: 抽屉打开时应该能接收事件，关闭时才穿透
            pointerEvents={isDrawerOpen.value ? 'auto' : 'none'}
          >
            {/* ✨ 修改点 2: 确保 contentScaleStyle 内部有 flex: 1，否则高度可能为 0 */}
            <Animated.View style={[{ flex: 1 }, contentScaleStyle]}>

              <Text style={{ color: '#fff', fontSize: 20, margin: 20, fontWeight: 'bold' }}>
                频道分类
              </Text>

              <FlatList
              data={mockChannelList}
              keyExtractor={(item, index) => `group-${index}`}
              // ✨ 极其重要：设为 false，防止和主页面 FlatList 冲突导致状态栏失效
              scrollsToTop={true} 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 12,
                paddingBottom: 60,
              }}
              renderItem={({ item: group, index }) => (
                <View style={{ marginBottom: 20 }}>
                  {/* 分类标题 */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                    <Text style={{ color: '#d8a56d', fontSize: 12, marginRight: 6 }}>●</Text>
                    <Text style={{ color: '#ccc', fontSize: 14, fontWeight: 'bold' }}>{group.name}</Text>
                  </View>

                  {/* 子频道列表：这里用 View + map，因为这不是嵌套 FlatList，不影响性能 */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {group.data.map((sub) => (
                      <Pressable
                        key={sub.key}
                        onPress={() => console.log('点击了:', sub.name)}
                        style={({ pressed }) => [
                          {
                            backgroundColor: '#3d6fa3',
                            opacity: pressed ? 0.6 : 1,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            borderRadius: 6,
                            marginRight: 8,
                            marginBottom: 8,
                            maxWidth: 150,
                          }
                        ]}
                      >
                        <Text style={{ color: '#fff', fontSize: 13 }}>{sub.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
            />
            </Animated.View>
          </Animated.View>

        </GestureHandlerRootView>}


      </>
    );
  };

  const SecondScene = () => <View style={styles.scene}><Text style={styles.title}>第二页</Text></View>;
  const ThirdScene = () => <View style={styles.scene}><Text style={styles.title}>第三页</Text></View>;

  const renderScene = ({ route }: any) => {
    switch (route.key) {
      case 'first':
        return <FirstScene />;
      case 'second':
        return <SecondScene />;
      case 'third':
        return <ThirdScene />;
      default:
        return null;
    }
  };

  const renderTabBar = (
    props: SceneRendererProps & { navigationState: NavigationState<any> }
  ) => (
    <TabBar
      {...props}
      indicatorStyle={styles.indicator}
      style={styles.tabBar}
      labelStyle={styles.label}
      activeColor="#fff"
      inactiveColor="rgba(255,255,255,0.7)"
      pressColor="rgba(255,255,255,0.2)"
      scrollEnabled={false}
    />
  );

  // === Main TabView Component ===
  return (
    <TabView
      navigationState={{ index, routes }}
      // renderScene={SceneMap({ first: FirstScene, second: SecondScene, third: ThirdScene })}
      renderScene={renderScene}
      onIndexChange={(i) => {
        setIndex(i);
        currentTabIndex.value = i;
        if (i !== 0) {
          translateX.value = withTiming(-DRAWER_WIDTH);
          pageTranslateX.value = withTiming(0);
          isDrawerOpen.value = false;
          setSwipeEnabled(true);
        }
      }}
      swipeEnabled={true}
      renderTabBar={renderTabBar}
      initialLayout={{ width: layout.width }}
      lazy={true}
      lazyPreloadDistance={3} // 确保预加载和保留所有场景 (3个场景，2就够了)
    />
    // <>
    //   <LinearGradient
    //     colors={['#000000', '#fdd15c']}
    //     locations={[0, 1]}
    //     start={{ x: 0.5, y: 0.3 }}
    //     end={{ x: 0.5, y: 1 }}
    //     style={{ flex: 1 }}
    //   >
    //     <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
    //        <ScrollView
    //           // ref={scrollViewRef}
    //           horizontal
    //           showsHorizontalScrollIndicator={false}
    //           // snapToInterval={ITEM_WIDTH}
    //           decelerationRate="fast"
    //           // onMomentumScrollEnd={handleScroll}
    //           scrollEventThrottle={16}
    //         >
    //          <View style={{height:300}}></View>
    //         </ScrollView>
    //       <View style={{ height: 900,borderWidth:1, }}></View>

    //     </ScrollView>
    //   </LinearGradient>
    //   <FloatingBall />
    // </>
    // <>
    // <PMList />
    // </>
  );
}

const styles = StyleSheet.create({
  scene: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center'
  },
  tabBar: {
    backgroundColor: '#2c598c',           // 和你的抽屉同色，更协调
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
    marginTop: 40,
  },
  drawerItem: {
    marginVertical: 12,
    marginLeft: 20, // 调整位置
    padding: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  drawerText: {
    color: '#fff',
    fontSize: 18,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000', // 遮罩背景色
    zIndex: 15,
  },
  indicator: {
    backgroundColor: '#fff',              // 指示条颜色
    height: 3,
    borderRadius: 2,
    marginBottom: 2,
    // 可选：加一点粗细变化更高级
    // height: 4,
    // borderRadius: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'none',                // 不大写
    margin: 8,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#2c598c',
    paddingTop: 60,
    zIndex: 20
  },
  // [表情] 遮罩层样式保持不变，但 Animated.View 实例上不再使用 pointerEvents="box-none"
  overlay: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor: 'rgba(0,0,0,0.4)', 
    left: DRAWER_WIDTH, zIndex: 15
  },
  edgeTrigger: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: screenWidth / 2,  // 半屏宽度
    zIndex: 25,
    opacity: 0,              // 完全透明
    backgroundColor: 'transparent'
  },
  title: { fontSize: 20, marginBottom: 20 },
});
