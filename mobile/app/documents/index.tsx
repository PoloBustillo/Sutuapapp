import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card } from '@/components/ui';
import { ExternalLink, FileText, BookOpen, Scale } from 'lucide-react-native';
import { documents, categories, DocumentData } from './data';

const iconMap: Record<string, React.ComponentType<any>> = { FileText, BookOpen, Scale };

function DocIcon({ name, color, size }: { name: string; color: string; size: number }) {
  const Icon = iconMap[name] || FileText;
  return <Icon color={color} size={size} />;
}

export default function DocumentsScreen() {
  const { colors } = useThemeStore();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = React.useState('Todos');

  const filtered = selectedCategory === 'Todos'
    ? documents
    : documents.filter(d => d.category === selectedCategory);

  const handlePress = (doc: DocumentData) => {
    if (doc.webUrl) {
      Linking.openURL(doc.webUrl);
    } else {
      router.push(`/documents/${doc.id}`);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Documentos" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryPill,
                { backgroundColor: selectedCategory === cat ? colors.primary : colors.surface, borderColor: colors.border },
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.categoryText, { color: selectedCategory === cat ? '#fff' : colors.text }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.map((doc) => (
          <TouchableOpacity key={doc.id} onPress={() => handlePress(doc)}>
            <Card variant="elevated" style={styles.docCard}>
              <View style={[styles.docIcon, { backgroundColor: colors.primary }]}>
                <DocIcon name={doc.iconName} color="#fff" size={22} />
              </View>
              <View style={styles.docInfo}>
                <Text style={[styles.docTitle, { color: colors.text }]}>{doc.title}</Text>
                <Text style={[styles.docDesc, { color: colors.textSecondary }]}>{doc.description}</Text>
              </View>
              <ExternalLink color={colors.textSecondary} size={18} />
            </Card>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.linkButton, { borderColor: colors.primary }]}
          onPress={() => Linking.openURL('https://www.suntuapweb.com/documentos/')}
        >
          <ExternalLink color={colors.primary} size={18} />
          <Text style={[styles.linkText, { color: colors.primary }]}>Ver documentos en la web</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  categoryRow: { marginBottom: 16, marginHorizontal: -16, paddingHorizontal: 16 },
  categoryPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, borderWidth: 1 },
  categoryText: { fontSize: 13, fontWeight: '600' },
  docCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 14 },
  docIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  docInfo: { flex: 1, marginLeft: 12 },
  docTitle: { fontSize: 14, fontWeight: '600' },
  docDesc: { fontSize: 12, marginTop: 4, lineHeight: 16 },
  linkButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20, padding: 14, borderWidth: 1.5, borderRadius: 12 },
  linkText: { fontSize: 14, fontWeight: '600' },
});
