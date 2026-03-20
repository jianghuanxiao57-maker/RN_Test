import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, FlatList, Image, InteractionManager, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import EventMask from "../components/EventMask";
import { ArticleItem } from "../components/PictureList";
import { post } from "./request";
const { width } = Dimensions.get('window');
const ITEM_HEIGHT = Math.round(width * 0.6); // 根据宽度按比例设置高度
export default function FirstList() {
    //内容列表
    const [ArticleList, setArticleList] = useState<any>([]);
    const [visibleWindow, setVisibleWindow] = useState(false);
    const RedEnvelopeRef = useRef<any>(null);
    //当前页码
    const [currentPage, setCurrentPage] = useState(1);
    //是否正在加载更多
    const [loadingMore, setLoadingMore] = useState(false);
    // ⭐ 防止初始化触发
    const firstLoadRef = useRef(true);

    // 路由导航
    // const router = useRouter();
    const navigation = useNavigation();


    const GetDataList = async (page = currentPage) => {
        let data = {
            isFiltSmallCircle: false,
            isFiltVulgarWord: false,
            isShowBlockArticle: true,
            limit: -1,
            pageIndex: page,
            pageSize: 25,
            sort: 0,
            thumb: "Y",
            thumb_max_height: 20,
            thumb_max_width: 20,
            type: "AN"
        }
        const res = await post("api/ApiPost/articleList", data);
        console.log(res);
        let { dataList } = res.data.data;
        fetchImageSizes(dataList);
        if (res.success) {
            if (page == 1) {
                setArticleList(dataList);
            } else {
                setArticleList((prevList: any[]) => [...prevList, ...dataList]);
            }
            setCurrentPage(page);
        }
    };

    const fetchImageSizes = (dataList: any[]) => {
        dataList.forEach(item => {
            if (item.cacheBlur) {
                Image.getSize(
                    item.cacheBlur,
                    (width, height) => {
                        item.imgWidth = width;
                        item.imgHeight = height;
                        updateHeatList(item);
                    },
                    () => {
                        // updateHeatList(item); // 获取失败也更新
                    }
                );
            }
        });
    };

    // 更新图片宽高数据
    const updateHeatList = (updatedItem: any) => {
        InteractionManager.runAfterInteractions(() => {
            setArticleList((prevList: any[]) =>
                prevList.map((item: any) =>
                    item.messageId === updatedItem.messageId
                        ? { ...item, imgWidth: updatedItem.imgWidth, imgHeight: updatedItem.imgHeight }
                        : item
                )
            );
        });
    };

    //上拉加载
    const LoadMore = async () => {
        if (firstLoadRef.current) return; // ⭐ 阻止 FlatList 初始化触发

        if (loadingMore) return;
        setLoadingMore(true);

        const nextPage = currentPage + 1;
        await GetDataList(nextPage);

        setLoadingMore(false);
    };

    useEffect(() => {
        GetDataList(1).then(() => {
            firstLoadRef.current = false; // ⭐ 初始化完成后再允许加载更多
        });
    }, []);

    // 路由跳转函数
    const navigateToDetail = (item: any) => {
        // 跳转到详情页面，传递文章数据
        // router.push({
        //     pathname: 'screens/HomeScreen',
        //     params: {
        //         messageId: item.messageId,
        //         messageTitle: item.messageTitle,
        //         messageAuthor: item.messageAuthor,
        //         thumbnail: item.thumbnail,
        //         cacheBlur: item.cacheBlur
        //     }
        // });
        navigation.navigate('screens/HomeScreen', {
            messageId: item.messageId,
            messageTitle: item.messageTitle,
            messageAuthor: item.messageAuthor,
            thumbnail: item.thumbnail,
            cacheBlur: item.cacheBlur,
        });

    };


    const renderItem = ({ item }: {
        item: {
            uri: string,
            messageTitle: string,
            thumbnail: string,
            messageAuthor: string,
            cacheBlur: string
        }
    }) => (
        <TouchableOpacity style={styles.ItemBox}
            onPress={() => {
                // console.log(item);
                navigateToDetail(item); // 添加路由跳转
            }}
        >
            <Text style={styles.Caption}>{item.messageAuthor}</Text>
            <View style={{ width: 400 }}>
                {item.cacheBlur && <ArticleItem item={item} />}
            </View>
            <Text style={styles.messageTitle}>{item.messageTitle}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={{ marginTop: 10 }}>
            <FlatList
                data={ArticleList}
                // keyExtractor={(item: any, index: number) => item.messageId + index}
                keyExtractor={(item: any, index) => `${item.messageId}-${index}`}
                renderItem={renderItem}
                contentContainerStyle={{ padding: 12 }}
                showsVerticalScrollIndicator={false}
                initialNumToRender={6}
                maxToRenderPerBatch={10}
                windowSize={11}
                //  onEndReachedThreshold={0.1}
                onEndReached={LoadMore}
                onMoveShouldSetResponderCapture={(evt) => {
                    // 用户上下滑为主时不让事件冒泡到 TabView
                    return Math.abs(evt.nativeEvent.dy) > Math.abs(evt.nativeEvent.dx);
                }}
            />
            <EventMask bcShow={true} visible={visibleWindow} ref={RedEnvelopeRef}>
                <View style={{ position: 'relative', width: '100%', alignItems: 'center' }}>
                    <Image style={styles.EventImg} resizeMode="contain" source={require('../../static/Event/dhah.png')} />
                    <Image style={styles.StarsImg} resizeMode="contain" source={require('../../static/Event/Stars.png')} />
                    <View style={styles.MainBox}>
                        <View style={styles.Redenvelope}>
                            <View style={styles.RedenvelopeTopBox}>
                                <Image
                                    style={styles.FireworksImg}
                                    // resizeMode="contain"
                                    source={require('../../static/Event/beij.png')}
                                />
                            </View>
                            <LinearGradient
                                colors={['#fdd15c', '#fffaee']}
                                locations={[0.08, 0.92]}
                                start={{ x: 0.2, y: 0 }}
                                end={{ x: 0.8, y: 1 }}
                                style={styles.RedenvelopeBottomBox}
                            >

                            </LinearGradient>
                            <Image style={styles.PieceGoldImg} resizeMode="cover" source={require('../../static/Event/PieceGold.png')} />

                            <TouchableOpacity style={styles.LotteryBox} activeOpacity={1} >
                                <LinearGradient
                                    colors={['#ff5d1d', '#993811']}
                                    start={{ x: 0.5, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}
                                    style={styles.LinearBox}
                                >
                                    <Text style={[styles.LuckTitle]}>
                                        立刻抽獎
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </EventMask >
        </View>
    )
}

const styles = StyleSheet.create({
    ItemBox: {
        marginBottom: 14,
        backgroundColor: '#fff',
        borderRadius: 8,
        paddingVertical: 10,
        // paddingHorizontal: 10,
        width: '100%',
        overflow: 'hidden',
        alignContent: 'center',
        elevation: 2,
    },
    image: {
        width: '100%',
        height: ITEM_HEIGHT,
        marginTop: 10
    },
    Caption: {
        // padding: 8,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    messageTitle: {
        fontSize: 14,
        color: '#346599',
        marginTop: 10
    },
    scene: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center'
    },
    MainBox: {
        // borderWidth: 1,
        paddingHorizontal: 14,
        width: '100%',
    },
    Title: {
        fontSize: (40),
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        fontFamily: 'OpenSans',
        textShadowOffset: { width: 0, height: 4 },
        textShadowRadius: 4,
        textShadowColor: 'rgba(0, 0, 0, 0.25)',
    },
    Redenvelope: {
        marginTop: (72),
        borderColor: '#fff',
        height: (330),
        // position: 'relative',
        width: '100%',
        // borderWidth:1,
        overflow: 'hidden',
    },
    EventImg: {
        width: '100%',
        height: (54),
        zIndex: 1,
    },
    FireworksImg: {
        width: (350),
        height: '140%',
        position: 'absolute',
        bottom: (0),
        right: (0),
        // top: (50),
        // left: $(21),
        zIndex: 1,
    },
    StarsImg: {
        width: (87),
        height: (138),
        position: 'absolute',
        top: (80),
        right: (5.5),
        zIndex: 4,
    },
    PieceGoldImg: {
        width: (225),
        height: (269),
        position: 'absolute',
        bottom: (-3),
        borderBottomRightRadius: 23,
        right: (0),
        // opacity: 0.3,
        zIndex: 5,
        // borderWidth:1,
    },
    RedenvelopeTopBox: {
        // borderWidth: 1,
        borderColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '50%',
        position: 'absolute',
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        top: 0,
        left: 0,
        right: 0,
    },
    RedenvelopeBottomBox: {
        // borderWidth: 1,
        borderColor: '#fff',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        height: '50%',
        position: 'absolute',
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        bottom: 0,
        left: 0,
        right: 0,
    },
    LinearBox: {
        width: '100%',
        borderRadius: 10,
        // paddingVertical: 18,
        height: (56),
        justifyContent: 'center',
        alignItems: 'center',
        // position: 'absolute',
        // right: 0,
        zIndex: 5,
    },
    LuckTitle: {
        fontSize: (18),
        color: '#fff',
        fontWeight: 'bold',
        textAlign: 'center',
        height: (56),
        textAlignVertical: 'center', // ✅ Android 上必要
        ...Platform.select({
            ios: {
                position: 'absolute',
                top: '36%'

                // transform: [{ translateY: -9 }], // -fontSize的一半，手动偏移
            },
            android: {
                includeFontPadding: false,
                lineHeight: 18,
                paddingTop: (2), // 解决安卓上文字顶部有空隙
            }
        })
    },
    LotteryBox: {
        zIndex: 5,
        position: 'absolute',
        bottom: (20),
        width: '100%',
        paddingHorizontal: (60),
    },

});