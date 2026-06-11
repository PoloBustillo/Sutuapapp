import { List, Datagrid, TextField, Edit, SimpleForm, TextInput, SelectInput, BooleanInput, DateField } from 'react-admin';

const typeChoices = [
  { id: 'news', name: 'Noticia' },
  { id: 'bulletin', name: 'Boletín' },
  { id: 'assembly_call', name: 'Convocatoria' },
  { id: 'event', name: 'Evento' },
  { id: 'general', name: 'General' },
];

const audienceChoices = [
  { id: 'all', name: 'Todos' },
  { id: 'active', name: 'Activos' },
  { id: 'retired', name: 'Jubilados' },
  { id: 'dependency', name: 'Dependencia' },
  { id: 'delegation', name: 'Delegación' },
];

export const CommunicationList = () => (
  <List>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <TextField source="title" />
      <TextField source="type" />
      <BooleanInput source="is_published" />
      <DateField source="created_at" />
    </Datagrid>
  </List>
);

export const CommunicationEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="title" />
      <TextInput source="content" multiline rows={5} />
      <SelectInput source="type" choices={typeChoices} />
      <SelectInput source="target_audience" choices={audienceChoices} />
      <BooleanInput source="is_published" />
    </SimpleForm>
  </Edit>
);
