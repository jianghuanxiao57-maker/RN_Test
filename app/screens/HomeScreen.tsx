import React from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';

const mockData = Array.from({ length: 20 }).map((_, index) => ({
  id: index + 1,
  messageId: 8000000 + index,
  messageTitle: `测试标题 ${index + 1}：光之美少女相关内容`,
  messageAuthor: `作者${index + 1}`,
  thumbnail: `https://picsum.photos/200/200?random=${index + 1}`,
  cacheBlur: `https://picsum.photos/20/20?random=${index + 1}`,
}));

export default function HomeScreen({ navigation }: any) {
  const renderItem = ({ item }: any) => {
    return (
      <TouchableOpacity
        style={{
          padding: 16,
          borderBottomWidth: 1,
          borderColor: '#eee',
          backgroundColor: '#000',
          borderRadius: 8,
        }}
        onPress={() => {
          // navigation.navigate('Home', item); // 👉 这里传参数
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
          {item.messageTitle}
        </Text>
        <Text style={{ color: '#666', marginTop: 4 }}>
          作者：{item.messageAuthor}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={mockData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}