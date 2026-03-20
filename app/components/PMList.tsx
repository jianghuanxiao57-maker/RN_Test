import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  DeviceEventEmitter,
  FlatList,
  PanResponder,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import { http } from '@Utils/http/useFetch';
// import { headerIconPath } from '../../../DetailsScreen/useFun';
// import { formatSmartTime } from '@Utils/common/conmonFun';
// import SkeletonLoding from '@Components/SkeletonLoding/SkeletonLoding';
// import { appContext } from '@Utils/appContext/appContext'
type SwipeableRowProps = {
  item: any;
  onDelete?: () => void;
  onPress: () => void;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onDeleteSuccess: (id: string) => void;
};
//内容组件
const SwipeableRow = ({ item, onDelete, onPress, isOpen, onOpen, onClose, onDeleteSuccess }: SwipeableRowProps) => {
  const pan = useRef(new Animated.Value(0)).current;
  const buttonWidth = 80;
  const SWIPE_THRESHOLD = buttonWidth * 0.3;
  const isSwiping = useRef(false);
  // const contextValue: any = useContext(appContext); //主控制，风格，字体
  useEffect(() => {
    if (!isOpen) {
      Animated.spring(pan, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 0,
      }).start(() => {
        onClose && onClose();
      });
    }
  }, [isOpen]);

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
    },
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dx < 0 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.5) {
        isSwiping.current = true;
        const dx = Math.max(gestureState.dx, -buttonWidth);
        pan.setValue(dx);
      } else if (gestureState.dx > 0 && isOpen) {
        const dx = Math.min(gestureState.dx - buttonWidth, 0);
        pan.setValue(dx);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -SWIPE_THRESHOLD) {
        Animated.spring(pan, {
          toValue: -buttonWidth,
          useNativeDriver: true,
          bounciness: 0,
        }).start(() => {
          onOpen && onOpen();
        });
      } else {
        Animated.spring(pan, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 0,
        }).start(() => {
          onClose && onClose();
        });
      }
      isSwiping.current = false;
    },
    onPanResponderTerminate: () => {
      Animated.spring(pan, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 0,
      }).start(() => {
        onClose && onClose();
      });
      isSwiping.current = false;
    },
  });

  const deleteButtonTranslateX = pan.interpolate({
    inputRange: [-buttonWidth, 0],
    outputRange: [0, buttonWidth],
    extrapolate: 'clamp',
  });

  //删除聊天记录
  const handleDelete = (item: any) => {
    Alert.alert(t('PMList.Delete'), `${t('Individual.DeleteRecords1')}${item.from?.nickname || item.to?.nickname}${t('Individual.DeleteRecords2')}`, [
      { text: t('Collectiveprompt.Cancel') },
      {
        text: t('Collectiveprompt.confirm'),
        onPress: () => {
          Deletechat(item);
        },
      },
    ]);
  };

  //删除聊天记录接口
  const Deletechat = async (item: any) => {
    console.log(item);
    let data = {
      userId: item.from?.userid || item.to?.userid,
    };
    console.log(data);
    const res = await http.post(`api/PMessage/removePMByUserId/${data.userId}`);
    console.log(res);
    if (res.status === 200) {
      onDeleteSuccess(item.id);
    } else {
      Alert.alert(t('DeleteUser.DeleteFailed'));
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.rowContainer, { transform: [{ translateX: pan }] },
       
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity style={styles.ListContentBox} onPress={onPress} activeOpacity={0.8}>
          {/* {item.from?.icon_no || item.to?.icon_no ? (
                        <Image
                            source={{ uri: `${headerIconPath}${item.from?.icon_no || item.to?.icon_no}.gif` }}
                            style={styles.LogoImg}
                        />
                    ) : (
                        <Image source={require('../../../../static/Indivdual/Profile.png')} style={styles.LogoImg} />
                    )} */}
          <View style={styles.SubjectBox}>
            <View style={styles.ContentBox}>
              <View style={styles.TitleContainer}>
                <Text
                  style={[
                    styles.ListTitle,
                    { color: item.from?.gender || item.to?.gender === 'M' ? '#346599' : '#cb6363' },
                  ]}
                  numberOfLines={1}
                >
                  {item.from?.nickname || item.to?.nickname}
                </Text>
                <Text style={styles.Listtaiwan} numberOfLines={1}>
                  {item.taiwan}
                </Text>
              </View>
              <Text style={[styles.ListContent]} numberOfLines={2}>
                {item.to ? '你:' : null}
                {item.content}
              </Text>
            </View>
            <TouchableOpacity style={styles.JoinBox}>
              {item.from?.unReadCount > 0 ? <View style={styles.Messagestatus} /> : null}
              <Text style={styles.JoinTitle}>1111</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View
        style={[styles.deleteButtonContainer, { transform: [{ translateX: deleteButtonTranslateX }] }]}
      >
        <TouchableOpacity style={styles.deleteButton} onPress={() => { handleDelete(item) }}>
          <Text style={[styles.deleteButtonText]}>1111</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

type NewPMListProps = {
  search?: string;
};

//接口列表
const NewPMList = ({ search }: NewPMListProps) => {
  // const navigation = useNavigation();
  //内容数组
  const [PMList, setPMList] = useState<any[]>([]);
  //分页设置
  const [Settings, setSettings] = useState({ Page: 1, lock: false });
  //下拉刷新
  const [loadingMore, setLoadingMore] = useState(false);
  //滑动删除的
  const [openRowId, setOpenRowId] = useState<string | null>(null);

  // 新增状态控制骨架屏显示
  const [isLoading, setIsLoading] = useState(true);

  // const contextValue: any = useContext(appContext); //主控制，风格，字体

  //GEt接口
  const GetPMList = async (page = 1, search = inputValue) => {
    setLoadingMore(true);
    let data = [
      {
        id: 3530802,
        date: 1753687687,
        content: "<img data-icons=\"#hoho#\" src=\"/faces/hoho.gif\" alt=\"#hoho#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" />",
        from: {
          userid: 710678,
          nickname: "管田将军",
          gender: "M",
          mbr_class: 9,
          icon_no: 44,
          isBlocked: false,
          date_join: 1750409462,
          author_class_name: "高登職員",
          is_followed: true,
          isRead: null,
          unReadCount: 0
        },
        to: null
      },
      {
        id: 3530803,
        date: 1753687687,
        content: "<img data-icons=\"#hoho#\" src=\"/faces/hoho.gif\" alt=\"#hoho#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" />",
        from: {
          userid: 710678,
          nickname: "管田将军",
          gender: "M",
          mbr_class: 9,
          icon_no: 44,
          isBlocked: false,
          date_join: 1750409462,
          author_class_name: "高登職員",
          is_followed: true,
          isRead: null,
          unReadCount: 0
        },
        to: null
      },
      {
        id: 3530805,
        date: 1753687687,
        content: "<img data-icons=\"#hoho#\" src=\"/faces/hoho.gif\" alt=\"#hoho#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" />",
        from: {
          userid: 710678,
          nickname: "管田将军",
          gender: "M",
          mbr_class: 9,
          icon_no: 44,
          isBlocked: false,
          date_join: 1750409462,
          author_class_name: "高登職員",
          is_followed: true,
          isRead: null,
          unReadCount: 0
        },
        to: null
      },
      {
        id: 3530202,
        date: 1753687687,
        content: "<img data-icons=\"#hoho#\" src=\"/faces/hoho.gif\" alt=\"#hoho#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" /><img data-icons=\"#kill#\" src=\"/faces/kill.gif\" alt=\"#kill#\" />",
        from: {
          userid: 710678,
          nickname: "管田将军",
          gender: "M",
          mbr_class: 9,
          icon_no: 44,
          isBlocked: false,
          date_join: 1750409462,
          author_class_name: "高登職員",
          is_followed: true,
          isRead: null,
          unReadCount: 0
        },
        to: null
      }
    ]
    setPMList(data);

  };

  //刷新PM传过来的状态
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('ChatPM', (ids) => {
      // 复制一份 PMList 数组
      const newPMList = [...PMList];
      // 遍历新数组
      newPMList.forEach((item) => {
        if (String(item.id) == String(ids)) {
          if (item.from) {
            item.from.unReadCount = 0;
          }
        }
      });
      // 更新 PMList 状态
      setPMList(newPMList);
      // console.log(ids, '刷新个人信息')
    });
    return () => sub.remove();
  }, [PMList]);

  //挂载接口
  useEffect(() => {
    GetPMList(1);
  }, []);

  // 删除成功处理函数
  const handleDeleteSuccess = (userId: string) => {
    setPMList(prevList => prevList.filter(item =>
      (item.id) !== userId
    ));
  };
  // 输入框内容变化
  const [searchStatus, setSearchStatus] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const inputChange = (text: string) => {
    if (!text) {
      setSearchStatus(false)
    }
    setInputValue(text)
  }
  const searchFun = async () => {
    if (!inputValue) {
      Alert.alert(t('common.EnterKeyword'))
      return
    }
    GetPMList(1, inputValue);
  }
  //键盘离开事件
  const FilterPersonal = async () => {
    GetPMList(1, inputValue);
  }


  //搜索内容部分
  const renderSearch = () => {
    return (
      <View style={styles.OuterLayerBox}>
        <View style={styles.LayersearchBox}>
          <View style={[styles.searchBox]}>
            <View style={styles.searchIcon}>
              {/* <Icon name="search" style={[styles.searchIconStr, searchStatus ? styles.searchActive : {}]} /> */}
            </View>
            <View style={[styles.searchInput, styles.searchInputContainer]}>
              <TextInput
                value={inputValue}
                style={[styles.searchInputHtml,
                // { color: inputValue ? contextValue.Theme.SearchThemes.SearchHighlight : contextValue.Theme.SearchThemes.SearchInputColor },
                { fontWeight: inputValue ? 'bold' : 'normal' }
                ]}
                onChangeText={(text) => {
                  inputChange(text);
                }}
                onBlur={() => {
                  FilterPersonal()
                }}
              />
              {inputValue.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    inputChange(''); // 清空输入框内容
                    GetPMList(1, '');
                    console.log(inputValue);
                  }}
                  style={styles.clearIconContainer}
                >
                  {/* <Icon name="times-circle" style={styles.clearIcon} /> */}
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity onPress={() => searchFun()} style={styles.searchButton}>
              <Text style={[styles.searchText]}>
                1111
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )
  }

  // 新增刷新状态
  const [refreshing, setRefreshing] = useState(false);

  // 新增刷新函数
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // 重新加载第一页数据
      setIsLoading(true)
      await GetPMList(1);

    } catch (error) {
      console.error('刷新失败', error);
    } finally {
      setRefreshing(false);
    }
  };

  //上拉加载
  const loadMore = async () => {
    if (Settings.lock || loadingMore) return;
    const nextPage = Settings.Page + 1;
    await GetPMList(nextPage);
  };

  //底部加载
  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={[styles.loadingContainer, styles.ListBottom]}>
          <ActivityIndicator size="small" color="#070707" />
        </View>
      );
    }
    return (
      <View style={styles.ListBottom}>
        <Text style={[styles.noMoreData]}>jiazai</Text>
      </View>
    );
  };

  return (
    <>
      {renderSearch()}
      {!isLoading ? (
        <Text></Text>
      ) : PMList.length > 0 ? (
        <FlatList
          data={PMList}
          style={{ marginTop: 30, }}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <SwipeableRow
              item={item}
              isOpen={openRowId === item.id.toString()}
              onOpen={() => setOpenRowId(item.id.toString())}
              onClose={() => {
                if (openRowId === item.id.toString()) setOpenRowId(null);
              }}
              onPress={() => {
                // (navigation as any).navigate('ChatList', {
                //     userId: item.from?.userid || item.to?.userid,
                //     userName: item.from?.nickname || item.to?.nickname,
                //     AllItem: item,
                //     Status:1,
                // });
              }}
              // 传递删除成功回调
              onDeleteSuccess={handleDeleteSuccess}
            />
          )}
          onEndReached={loadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              // 添加下拉刷新属性
              refreshing={refreshing}
              onRefresh={onRefresh}
              // colors={[Platform.OS === 'ios' ? contextValue.Theme.MyplasticCoins.TitleColor : '#000000']} // 刷新指示器颜色
              progressBackgroundColor="#FFFFFF" // 刷新指示器背景颜色
            />
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText]}>
            111
          </Text>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative'
  },
  OuterLayerBox: {
    width: "100%",
    zIndex: 4,
  },
  LayersearchBox: {
    paddingHorizontal: (25),
    marginTop: (15),
  },
  searchBox: {
    width: '100%',
    height: (56),
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    flexDirection: 'row',
    boxShadow: '0 3px 5px 0 rgba(0, 0, 0, 0.06)'
  },
  searchIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    width: (50),
    height: '100%',
  },
  searchIconStr: {
    fontSize: (21),
    color: '#a1a1a1',
  },
  searchActive: {
    color: '#2b2b2b',
  },
  searchInput: {
    height: '100%',
    flex: 1,
    alignItems: 'center',
  },
  searchInputHtml: {
    width: '100%',
    height: (56),
    color: '#2b2b2b',
    fontSize: (16),
    paddingRight: 30,
  },
  searchButton: {
    height: '100%',
    width: (55),
    paddingRight: (4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchText: {
    textAlign: 'center',
    // lineHeight: (55),
    // height: '100%',
    color: '#2c598c',
    fontSize: (16),
  },
  searchInputContainer: {
    position: 'relative',
    flex: 1,
  },
  clearIconContainer: {
    position: 'absolute',
    right: (2), // 距离右侧位置
    top: '50%',
    transform: [{ translateY: '-50%' }], // 垂直居中
    paddingHorizontal: (5),
  },
  clearIcon: {
    fontSize: (18),
    color: '#aaaaaa', // 图标颜色
  },
  rowContainer: {
    flexDirection: 'row',
    paddingVertical: (14),
    borderBottomColor: '#f5f5f5',
    borderBottomWidth: 1,
    backgroundColor: '#fff',
  },
  deleteButtonContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: (80),
  },
  deleteButton: {
    width: '100%',
    backgroundColor: '#ff5252',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  ListContentBox: {
    flex: 1,
    paddingHorizontal: (25),
    flexDirection: 'row',
    alignItems: 'center',
  },
  LogoImg: {
    width: (50),
    height: (50),
    borderRadius: 25,
  },
  SubjectBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: (7),
  },
  ContentBox: {
    flex: 1,
  },
  TitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: (4),
  },
  ListTitle: {
    fontSize: (16),
    flexShrink: 1,
    fontFamily: 'HelveticaNeue',
  },
  Listtaiwan: {
    fontSize: (16),
    fontWeight: 'bold',
    color: '#2b2b2b',
    paddingLeft: (16),
    flexShrink: 1,
    fontFamily: 'HelveticaNeue',
  },
  ListContent: {
    fontSize: (14),
    fontWeight: 'bold',
    color: '#2b2b2b',
    fontFamily: 'HelveticaNeue',
  },
  JoinBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: (10),
    minWidth: (60),
    flexDirection: 'row',
  },
  Messagestatus: {
    width: (8),
    height: (8),
    backgroundColor: '#fdd15c',
    marginRight: (6),
    borderRadius: 4,
    marginTop: (2),
  },
  JoinTitle: {
    textAlign: 'center',
    fontSize: (12),
    color: '#7e7e7e',
    fontFamily: 'HelveticaNeue',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -100,
  },
  emptyText: {
    fontSize: (16),
    color: '#7e7e7e',
    fontFamily: 'HelveticaNeue',
  },
  loadingContainer: {
    padding: 20,
  },
  ListBottom: {},
  noMoreData: {
    textAlign: 'center',
    padding: 20,
    color: '#070707',
    fontSize: (14),
  },
});

export default NewPMList;
