import { List, Datagrid, TextField, EmailField, Edit, SimpleForm, TextInput, SelectInput, BooleanInput } from 'react-admin';

const roleChoices = [
  { id: 'admin', name: 'Administrador' },
  { id: 'operator', name: 'Operador' },
  { id: 'affiliate', name: 'Afiliado' },
  { id: 'auditor', name: 'Auditor' },
];

export const UserList = () => (
  <List>
    <Datagrid rowClick="edit">
      <TextField source="id" />
      <EmailField source="email" />
      <TextField source="role" />
      <TextField source="is_active" />
      <TextField source="created_at" />
    </Datagrid>
  </List>
);

export const UserEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="email" disabled />
      <SelectInput source="role" choices={roleChoices} />
      <BooleanInput source="is_active" />
    </SimpleForm>
  </Edit>
);
