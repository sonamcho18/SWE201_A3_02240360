import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  BookList: undefined;
  BookDetail: { id: string };
  BookForm: { mode: 'create' } | { mode: 'edit'; id: string };
};

export type BookListProps = NativeStackScreenProps<RootStackParamList, 'BookList'>;
export type BookDetailProps = NativeStackScreenProps<RootStackParamList, 'BookDetail'>;
export type BookFormProps = NativeStackScreenProps<RootStackParamList, 'BookForm'>;
