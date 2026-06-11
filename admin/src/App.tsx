import { Admin, Resource } from 'react-admin';
import dataProvider from './dataProvider';
import authProvider from './authProvider';
import { UserList, UserEdit } from './resources/users';
import { AffiliateList, AffiliateEdit } from './resources/affiliates';
import { ReceiptList, ReceiptEdit } from './resources/receipts';
import { CommunicationList, CommunicationEdit } from './resources/communications';
import { VotationList, VotationEdit } from './resources/votations';

export default function App() {
  return (
    <Admin
      dataProvider={dataProvider}
      authProvider={authProvider}
      title="SUNTUAP Admin"
    >
      <Resource name="users" list={UserList} edit={UserEdit} />
      <Resource name="affiliates" list={AffiliateList} edit={AffiliateEdit} />
      <Resource name="receipts" list={ReceiptList} edit={ReceiptEdit} />
      <Resource name="communications" list={CommunicationList} edit={CommunicationEdit} />
      <Resource name="votations" list={VotationList} edit={VotationEdit} />
    </Admin>
  );
}
