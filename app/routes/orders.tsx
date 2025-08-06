import {
  AppProvider,
  Page,
  Layout,
  Card,
  IndexTable,
  useIndexResourceState,
  Text,
} from '@shopify/polaris';
import enTranslations from '@shopify/polaris/locales/en.json';
import axios from 'axios';
import { useEffect, useState } from 'react';





type Order = {
  id: number;
  order_number: number;
  customer: { first_name: string; last_name: string };
  airwaybill: string;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  
useEffect(() => {
  const fetchOrders = async () => {
    try {
      const response = await axios.get<Order[]>('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  fetchOrders();
}, []);


  const {
    selectedResources,
    allResourcesSelected,
    handleSelectionChange,
  } = useIndexResourceState(orders.map((o) => ({ id: o.id.toString() })));

  const rowMarkup = orders.map(({ id, order_number, customer, airwaybill }, index) => (
    <IndexTable.Row
      id={id.toString()}
      key={id}
      selected={selectedResources.includes(id.toString())}
      position={index}
    >
      <IndexTable.Cell>
        <Text as="span" fontWeight="medium">
          #{order_number}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        {customer.first_name} {customer.last_name}
      </IndexTable.Cell>
      <IndexTable.Cell>
        {airwaybill || '—'}
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <AppProvider i18n={enTranslations}>
      <Page
        title="Orders with Airwaybill"
        primaryAction={{
          content: 'Download CSV',
          onAction: () => alert('Download triggered (not implemented yet)'),
        }}
      >
        <Layout>
          <Layout.Section>
            <Card>
              <IndexTable
                resourceName={{ singular: 'order', plural: 'orders' }}
                itemCount={orders.length}
                selectedItemsCount={
                  allResourcesSelected ? 'All' : selectedResources.length
                }
                onSelectionChange={handleSelectionChange}
                headings={[
                  { title: 'Order # ' },
                  { title: 'Customer' },
                  { title: 'Airway Bill' },
                ]}
              >
                {rowMarkup}
              </IndexTable>
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    </AppProvider>
  );
}








// 'use client';

// import {
//   AppProvider,
//   Page,
//   Layout,
//   Card,
//   IndexTable,
//   useIndexResourceState,
//   Text,
// } from '@shopify/polaris';
// import enTranslations from '@shopify/polaris/locales/en.json';
// import axios from 'axios';
// import { useEffect, useState } from 'react';

// type Order = {
//   id: number;
//   order_number: number;
//   customer: { first_name: string; last_name: string };
//   airwaybill: string;
// }; 
// export default function Orders() {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<boolean>(false);
//   const [errMsg, setErrMsg] = useState<string>('');
// 1
//   useEffect(() => {
//     async function fetchOrders() {
//       setLoading(true);
//       try {
//         const res = await axios.get('/api/orders');

//         if (Array.isArray(res.data)) {
//           setOrders(res.data);
//           setError(false);
//         } else {
//           setError(true);
//         }
//       } catch (e) {
//         setError(true);
//         setErrMsg(e instanceof Error ? e.message : 'Unknown error');

//       } finally {
//         setLoading(false);
//       }
//     }
//     fetchOrders();
//   }, []);



//   const {
//     selectedResources,
//     allResourcesSelected,
//     handleSelectionChange,
//   } = useIndexResourceState(
//     Array.isArray(orders)
//       ? orders.map((o) => ({ id: o.id.toString() }))
//       : []
//   );

//   const rowMarkup = orders.map(({ id, order_number, customer, airwaybill }, index) => (
//     <IndexTable.Row
//       id={id.toString()}
//       key={id}
//       selected={selectedResources.includes(id.toString())}
//       position={index}
//     >
//       <IndexTable.Cell>
//         <Text as="span" fontWeight="medium">
//           #{order_number}
//         </Text>
//       </IndexTable.Cell>
//       <IndexTable.Cell>
//         {customer?.first_name} {customer?.last_name}
//       </IndexTable.Cell>
//       <IndexTable.Cell>
//         {airwaybill || '—'}
//       </IndexTable.Cell>
//     </IndexTable.Row>
//   ));

//   return (
//     <AppProvider i18n={enTranslations}>
//       <Page
//         title="Orders with Airwaybill"
//         primaryAction={{
//           content: 'Download CSV',
//           onAction: () => alert('Download triggered (not implemented yet)'),
//         }}
//       >
//         <Layout>
//           <Layout.Section>
//             <Card>
//               {loading ? (
//                 <Text variant="bodyMd" as="p" alignment="center" tone="subdued">
//                   Loading orders...
//                 </Text>
//               ) : error ? (
//                 <Text variant="bodyMd" as="p" alignment="center" tone="critical">
//                   Failed to load orders. {errMsg}
//                 </Text>
//               ) : orders.length === 0 ? (
//                 <Text variant="bodyMd" as="p" alignment="center" tone="subdued">
//                   No orders found.
//                 </Text>
//               ) : (
//                 <IndexTable
//                   resourceName={{ singular: 'order', plural: 'orders' }}
//                   itemCount={orders.length}
//                   selectedItemsCount={
//                     allResourcesSelected ? 'All' : selectedResources.length
//                   }
//                   onSelectionChange={handleSelectionChange}
//                   headings={[
//                     { title: 'Order #' },
//                     { title: 'Customer' },
//                     { title: 'Airway Bill' },
//                   ]}
//                 >
//                   {rowMarkup}
//                 </IndexTable>
//               )}
//             </Card>
//           </Layout.Section>
//         </Layout>
//       </Page>
//     </AppProvider>
//   );
// }
