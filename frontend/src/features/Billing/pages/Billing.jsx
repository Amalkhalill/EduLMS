import { useMemo, useState } from "react";

import {
  MdSearch,
  MdFileDownload,
  MdMoreVert,
  MdKeyboardArrowLeft,
  MdKeyboardArrowRight,
  MdKeyboardArrowDown,
  MdPayments,
  MdTrendingUp,
  MdPendingActions,
  MdReplay,
} from "react-icons/md";

import styles from "./Billing.module.css";


// =====================================================
// STATIC TRANSACTION DATA
// =====================================================

const transactions = [
  {
    id: "TXN-2084",
    school: "Bright Future Academy",
    amount: 1290,
    method: "Card ••••4421",
    plan: "Professional",
    date: "Aug 13",
    status: "Completed",
    invoice: "INV-2084",
  },

  {
    id: "TXN-2083",
    school: "Green Valley School",
    amount: 2990,
    method: "Bank Transfer",
    plan: "Enterprise",
    date: "Aug 12",
    status: "Completed",
    invoice: "INV-2083",
  },

  {
    id: "TXN-2082",
    school: "City Grammar School",
    amount: 49,
    method: "Card ••••9021",
    plan: "Basic",
    date: "Aug 11",
    status: "Pending",
    invoice: "INV-2082",
  },

  {
    id: "TXN-2079",
    school: "Beacon Learning Institute",
    amount: 299,
    method: "Card ••••1130",
    plan: "Enterprise",
    date: "Aug 08",
    status: "Failed",
    invoice: "INV-2079",
  },

  {
    id: "TXN-2078",
    school: "Oakridge Public School",
    amount: 890,
    method: "Card ••••7712",
    plan: "Professional",
    date: "Aug 07",
    status: "Completed",
    invoice: "INV-2078",
  },

  {
    id: "TXN-2077",
    school: "Sunrise Academy",
    amount: 490,
    method: "Bank Transfer",
    plan: "Basic",
    date: "Aug 06",
    status: "Refunded",
    invoice: "INV-2077",
  },

  {
    id: "TXN-2076",
    school: "Royal Grammar School",
    amount: 1290,
    method: "Card ••••4418",
    plan: "Professional",
    date: "Aug 05",
    status: "Completed",
    invoice: "INV-2076",
  },

  {
    id: "TXN-2075",
    school: "Westside High School",
    amount: 2990,
    method: "Bank Transfer",
    plan: "Enterprise",
    date: "Aug 04",
    status: "Completed",
    invoice: "INV-2075",
  },
];


// =====================================================
// SUMMARY DATA
// =====================================================

const summaryCards = [
  {
    title: "Total Revenue",
    value: "$842,910",
    change: "+18.2%",
    icon: MdPayments,
    type: "revenue",
  },

  {
    title: "Monthly Revenue",
    value: "$84,920",
    change: "+14.9%",
    icon: MdTrendingUp,
    type: "monthly",
  },

  {
    title: "Pending",
    value: "$3,840",
    change: "12 transactions",
    icon: MdPendingActions,
    type: "pending",
  },

  {
    title: "Refunded",
    value: "$7,210",
    change: "-4.8%",
    icon: MdReplay,
    type: "refunded",
  },
];


function Billing() {

  // ===================================================
  // STATES
  // ===================================================

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [dateFilter, setDateFilter] =
    useState("Last 30 days");

  const [currentPage, setCurrentPage] =
    useState(1);

  const [openAction, setOpenAction] =
    useState(null);


  // ===================================================
  // FILTER TRANSACTIONS
  // ===================================================

  const filteredTransactions = useMemo(() => {

    return transactions.filter((transaction) => {

      const searchValue =
        search.toLowerCase();

      const matchesSearch =
        transaction.id
          .toLowerCase()
          .includes(searchValue) ||

        transaction.school
          .toLowerCase()
          .includes(searchValue) ||

        transaction.invoice
          .toLowerCase()
          .includes(searchValue);


      const matchesStatus =
        statusFilter === "All Status" ||
        transaction.status === statusFilter;


      return (
        matchesSearch &&
        matchesStatus
      );

    });

  }, [search, statusFilter]);


  // ===================================================
  // STATUS CLASS
  // ===================================================

  const getStatusClass = (status) => {

    switch (status) {

      case "Completed":
        return styles.statusCompleted;

      case "Pending":
        return styles.statusPending;

      case "Failed":
        return styles.statusFailed;

      case "Refunded":
        return styles.statusRefunded;

      default:
        return "";
    }

  };


  // ===================================================
  // FORMAT AMOUNT
  // ===================================================

  const formatAmount = (amount) => {

    return `$${amount.toLocaleString()}`;

  };


  // ===================================================
  // ACTION HANDLER
  // ===================================================

  const handleAction = (
    action,
    transaction
  ) => {

    setOpenAction(null);

    if (action === "view") {

      alert(
        `Viewing ${transaction.id}`
      );

    }

    if (action === "invoice") {

      alert(
        `Opening ${transaction.invoice}`
      );

    }

  };


  // ===================================================
  // EXPORT
  // ===================================================

  const handleExport = () => {

    alert(
      "Transaction report export started."
    );

  };


  // ===================================================
  // DOWNLOAD REPORT
  // ===================================================

  const handleDownloadReport = () => {

    alert(
      "Payment report download started."
    );

  };


  return (

    <main className={styles.page}>

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className={styles.pageHeader}>

        <div>

          <h1 className={styles.title}>
            Billing & Transactions
          </h1>

          <p className={styles.subtitle}>
            Monitor revenue, invoices, refunds and
            failed Billing.
          </p>

        </div>


        <div className={styles.headerActions}>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleExport}
          >
            <MdFileDownload />

            Export
          </button>


          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleDownloadReport}
          >
            <MdFileDownload />

            Download Report
          </button>

        </div>

      </div>


      {/* =================================================
          SUMMARY CARDS
      ================================================= */}

      <section className={styles.summaryGrid}>

        {summaryCards.map((card) => {

          const Icon = card.icon;

          return (

            <div
              key={card.title}
              className={styles.summaryCard}
            >

              <div className={styles.summaryTop}>

                <span className={styles.summaryTitle}>
                  {card.title}
                </span>

                <div
                  className={`${styles.summaryIcon} ${styles[card.type]}`}
                >
                  <Icon />
                </div>

              </div>


              <div className={styles.summaryValue}>
                {card.value}
              </div>


              <div
                className={`
                  ${styles.summaryChange}
                  ${
                    card.type === "refunded"
                      ? styles.negative
                      : styles.positive
                  }
                `}
              >
                {card.change}
              </div>

            </div>

          );

        })}

      </section>


      {/* =================================================
          TRANSACTIONS SECTION
      ================================================= */}

      <section className={styles.transactionsCard}>

        {/* =================================================
            TABLE HEADER
        ================================================= */}

        <div className={styles.tableHeader}>

          <div>

            <h2 className={styles.tableTitle}>
              Billing & Transactions Records
            </h2>

            <p className={styles.tableSubtitle}>
              View and manage all payment activity.
            </p>

          </div>


          <button
            type="button"
            className={styles.downloadButton}
            onClick={handleDownloadReport}
          >
            <MdFileDownload />

            Download Report
          </button>

        </div>


        {/* =================================================
            FILTER BAR
        ================================================= */}

        <div className={styles.filterBar}>

          {/* SEARCH */}

          <div className={styles.searchWrapper}>

            <MdSearch
              className={styles.searchIcon}
            />

            <input
              type="text"
              placeholder="Search transaction..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              className={styles.searchInput}
            />

          </div>


          {/* STATUS */}

          <div className={styles.selectWrapper}>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
              className={styles.select}
            >

              <option>
                All Status
              </option>

              <option>
                Completed
              </option>

              <option>
                Pending
              </option>

              <option>
                Failed
              </option>

              <option>
                Refunded
              </option>

            </select>

            <MdKeyboardArrowDown
              className={styles.selectIcon}
            />

          </div>


          {/* DATE */}

          <div className={styles.selectWrapper}>

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(
                  event.target.value
                )
              }
              className={styles.select}
            >

              <option>
                Last 30 days
              </option>

              <option>
                Last 7 days
              </option>

              <option>
                Last 90 days
              </option>

              <option>
                This year
              </option>

            </select>

            <MdKeyboardArrowDown
              className={styles.selectIcon}
            />

          </div>

        </div>


        {/* =================================================
            TABLE
        ================================================= */}

        <div className={styles.tableWrapper}>

          <table className={styles.table}>

            <thead>

              <tr>

                <th>
                  Transaction ID
                </th>

                <th>
                  School
                </th>

                <th>
                  Amount
                </th>

                <th>
                  Method
                </th>

                <th>
                  Plan
                </th>

                <th>
                  Date
                </th>

                <th>
                  Status
                </th>

                <th>
                  Invoice
                </th>

                <th>
                  Actions
                </th>

              </tr>

            </thead>


            <tbody>

              {filteredTransactions.length > 0 ? (

                filteredTransactions.map(
                  (transaction) => (

                    <tr
                      key={transaction.id}
                      className={styles.tableRow}
                    >

                      <td>
                        <span className={styles.transactionId}>
                          {transaction.id}
                        </span>
                      </td>


                      <td>
                        <span className={styles.schoolName}>
                          {transaction.school}
                        </span>
                      </td>


                      <td>
                        <strong className={styles.amount}>
                          {formatAmount(
                            transaction.amount
                          )}
                        </strong>
                      </td>


                      <td>
                        <span className={styles.method}>
                          {transaction.method}
                        </span>
                      </td>


                      <td>
                        <span className={styles.plan}>
                          {transaction.plan}
                        </span>
                      </td>


                      <td>
                        <span className={styles.date}>
                          {transaction.date}
                        </span>
                      </td>


                      <td>

                        <span
                          className={`
                            ${styles.statusBadge}
                            ${getStatusClass(
                              transaction.status
                            )}
                          `}
                        >

                          <span
                            className={styles.statusDot}
                          ></span>

                          {transaction.status}

                        </span>

                      </td>


                      <td>

                        <button
                          type="button"
                          className={styles.invoiceButton}
                          onClick={() =>
                            handleAction(
                              "invoice",
                              transaction
                            )
                          }
                        >
                          {transaction.invoice}
                        </button>

                      </td>


                      <td>

                        <div className={styles.actionWrapper}>

                          <button
                            type="button"
                            className={styles.actionButton}
                            aria-label="Transaction actions"
                            onClick={() =>
                              setOpenAction(
                                openAction === transaction.id
                                  ? null
                                  : transaction.id
                              )
                            }
                          >
                            <MdMoreVert />
                          </button>


                          {openAction ===
                            transaction.id && (

                            <div
                              className={
                                styles.actionMenu
                              }
                            >

                              <button
                                type="button"
                                onClick={() =>
                                  handleAction(
                                    "view",
                                    transaction
                                  )
                                }
                              >
                                View transaction
                              </button>


                              <button
                                type="button"
                                onClick={() =>
                                  handleAction(
                                    "invoice",
                                    transaction
                                  )
                                }
                              >
                                View invoice
                              </button>

                            </div>

                          )}

                        </div>

                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan="9"
                    className={styles.emptyState}
                  >
                    No transactions found.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>


        {/* =================================================
            PAGINATION
        ================================================= */}

        <div className={styles.pagination}>

          <span className={styles.paginationText}>
            Showing{" "}
            <strong>
              {filteredTransactions.length}
            </strong>{" "}
            transactions
          </span>


          <div className={styles.paginationControls}>

            <button
              type="button"
              className={styles.pageButton}
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage(
                  Math.max(
                    1,
                    currentPage - 1
                  )
                )
              }
            >
              <MdKeyboardArrowLeft />
            </button>


            <button
              type="button"
              className={`${styles.pageNumber} ${styles.activePage}`}
            >
              1
            </button>


            <button
              type="button"
              className={styles.pageNumber}
              onClick={() =>
                setCurrentPage(2)
              }
            >
              2
            </button>


            <button
              type="button"
              className={styles.pageNumber}
              onClick={() =>
                setCurrentPage(3)
              }
            >
              3
            </button>


            <button
              type="button"
              className={styles.pageButton}
              onClick={() =>
                setCurrentPage(
                  currentPage + 1
                )
              }
            >
              <MdKeyboardArrowRight />
            </button>

          </div>

        </div>

      </section>

    </main>
  );
}


export default Billing;