import { EmptyState } from '@repo/ui/components/states';
import { SearchBox } from '~/components/search-box';
import { UnitsList } from '~/components/units-list';
import { useListParams } from '~/components/use-list-params';

export default function UnitsPage() {
  const { search, setSearch, filter, page, setPage } = useListParams();
  return (
    <>
      <SearchBox
        label="Search by unit or property"
        value={search}
        onChange={setSearch}
      />
      <UnitsList
        filter={filter}
        page={page}
        onPage={setPage}
        empty={
          filter ? (
            <EmptyState title={`Nothing found for "${filter}"`}>
              Check the spelling, or try a shorter word.
            </EmptyState>
          ) : (
            <EmptyState title="No units yet">
              A unit is one room, flat or house that a tenant rents. Add a
              property first, then its units.
            </EmptyState>
          )
        }
      />
    </>
  );
}
