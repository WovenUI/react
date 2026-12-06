export default function RawExample() {
  return (
    <div className="wu-table-scroll" tabIndex={0} role="region" aria-label="Units">
      <table className="wu-table hover">
        <thead>
          <tr>
            <th scope="col" aria-sort="ascending">
              <button type="button" className="wu-table-sort">
                Unit
              </button>
            </th>
            <th scope="col" className="wu-table-num">
              Rent (USD)
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Unit 204</td>
            <td className="wu-table-num">8,500</td>
          </tr>
          <tr>
            <td>Unit 512</td>
            <td className="wu-table-num">11,200</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td className="wu-table-num">19,700</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
