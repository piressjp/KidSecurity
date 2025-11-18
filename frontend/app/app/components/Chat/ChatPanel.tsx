import React, { RefObject, MutableRefObject } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type ChatMessage = {
  id: number;
  conteudo: string;
  dataEnvio: string;
  remetenteId: number;
  destinatarioId: number;
  lida: boolean;
};

type ScrollRefLike = RefObject<ScrollView | null> | MutableRefObject<ScrollView | null>;

export type ChatPanelProps = {
  title?: string;
  messages: ChatMessage[];
  messageText: string;
  onChangeMessageText: (text: string) => void;
  onSend: () => void;
  loading?: boolean;
  scrollRef?: ScrollRefLike | null;
  determineIsMine?: (msg: ChatMessage) => boolean;
  maxHeight?: number;
  showTitle?: boolean;
  variant?: 'comfortable' | 'compact';
  cardStyle?: ViewStyle;
  listStyle?: ViewStyle;
  quickTemplates?: Array<{ icon?: string; label: string; msg: string }>;
  onTemplatePress?: (msg: string) => void;
  templatesDisabled?: boolean;
};

export default function ChatPanel({
  title = 'Bate-Papo',
  messages,
  messageText,
  onChangeMessageText,
  onSend,
  loading = false,
  scrollRef,
  determineIsMine,
  maxHeight = 180,
  showTitle = true,
  variant = 'comfortable',
  cardStyle,
  listStyle,
  quickTemplates = [],
  onTemplatePress,
  templatesDisabled = false,
}: ChatPanelProps) {
  const isCompact = variant === 'compact';
  const titleMarginTop = isCompact ? 0 : 20;
  const outerMargin = isCompact ? 12 : 15;
  const innerPadding = isCompact ? 12 : 15;

  return (
    <View>
      {showTitle && (
        <Text style={{ marginTop: titleMarginTop, marginLeft: outerMargin, fontWeight: 'bold', fontSize: 18 }}>{title}</Text>
      )}
      <View style={{
        backgroundColor: '#0b2d4d',
        padding: innerPadding,
        margin: outerMargin,
        borderRadius: 15,
        ...(cardStyle || {})
      }}>
        <ScrollView
          ref={scrollRef as any}
          style={{ maxHeight, ...(listStyle as any) }}
          contentContainerStyle={{ paddingHorizontal: 6 }}
          onContentSizeChange={() => scrollRef?.current?.scrollToEnd({ animated: true })}
        >
          {loading && (
            <View style={{ paddingVertical: 8, alignItems: 'center' }}>
              <ActivityIndicator color="#fff" />
              <Text style={{ color: '#fff', marginTop: 6 }}>Carregando...</Text>
            </View>
          )}
          {messages.map(item => {
            const isMine = determineIsMine ? determineIsMine(item) : false;
            return (
              <View key={item.id} style={{ width: '100%', alignItems: isMine ? 'flex-end' : 'flex-start', marginVertical: 6 }}>
                <View style={{
                  backgroundColor: isMine ? '#2ecc71' : '#e9e9e9',
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 14,
                  maxWidth: '85%'
                }}>
                  <Text style={{ color: isMine ? '#003366' : '#000' }}>{item.conteudo}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
        {quickTemplates.length > 0 && (
          <View style={{ marginTop: 10, width: '100%' }}>
            {(() => {
              const maxItems = Math.min(quickTemplates.length, Math.ceil(quickTemplates.length / 2) * 2);
              const items = quickTemplates.slice(0, maxItems);
              const perRow = Math.ceil(items.length / 2);
              const rows = [items.slice(0, perRow), items.slice(perRow)];
              return rows.map((row, rowIdx) => (
                <View key={rowIdx} style={{ flexDirection: 'row', marginBottom: rowIdx === rows.length - 1 ? 0 : 8, gap: 8 }}>
                  {row.map((t, i) => (
                    <TouchableOpacity
                      key={t.label}
                      disabled={templatesDisabled}
                      onPress={() => onTemplatePress && onTemplatePress(t.msg)}
                      style={{
                        backgroundColor: '#1e3a5f',
                        borderRadius: 18,
                        paddingHorizontal: 8,
                        paddingVertical: 8,
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1,
                        minWidth: 0,
                        opacity: templatesDisabled ? 0.6 : 1,
                        minHeight: 34
                      }}
                    >
                      {t.icon ? <Ionicons name={t.icon as any} size={14} color="#fff" /> : null}
                      <Text numberOfLines={1} ellipsizeMode='tail' style={{ color: '#fff', marginLeft: t.icon ? 6 : 0, fontSize: 12, flexShrink: 1, minWidth: 0 }}>
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  {/* Preenche espaços vazios para manter largura máxima quando a linha tiver menos itens */}
                  {row.length < perRow && Array.from({ length: perRow - row.length }).map((_, k) => (
                    <View key={`spacer-${k}`} style={{ flex: 1, minWidth: 0 }} />
                  ))}
                </View>
              ));
            })()}
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
          <TextInput
            value={messageText}
            onChangeText={onChangeMessageText}
            placeholder='Escreva uma mensagem...'
            placeholderTextColor='#666'
            style={{
              flex: 1,
              backgroundColor: '#e9e9e9',
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 20,
            }}
          />
          <TouchableOpacity onPress={onSend} style={{ marginLeft: 8, backgroundColor: '#2ecc71', width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name='send' size={18} color='#fff' />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
