import React, { memo, useState } from "react";
import { Dimensions, Image, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');
// 减去 FlatList 的 padding (左右各 12)，并考虑一些微小的边距
const CONTAINER_WIDTH = width;
// --- 独立图片渲染组件 ---
export const ArticleItem = memo(({ item }: { item: any }) => {
    const [loaded, setLoaded] = useState(false);
    return (
        <View style={styles.ItemBox}>
            {
                <Image
                    source={{ uri: loaded ? item.thumbnail : item.cacheBlur }}
                    style={{
                        width: item.imgHeight > 500 ? item.imgWidth : item.imgWidth / 2,
                        height: item.imgHeight / 2,
                        borderRadius: 4,
                        maxWidth: 500
                    }}
                    resizeMode={item.imgHeight > 500 ? 'contain' : 'cover'}
                    onLoadEnd={() => setLoaded(true)}
                />
            }
        </View>
    );
});
const styles = StyleSheet.create({
    ItemBox: {
        // alignItems: 'center',
        // flexDirection: 'row',
        // width: 400,
    },
});
