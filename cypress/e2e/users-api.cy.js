
describe("Status 200 - User CRUD API Tests", () => {
  let userA;
  let userB;
  let headersA;
  let headersB;
  let adminHeaders;
  let roleTestId;
  let protectedTicketId;

  function deleteTestUser(id) {
    return cy.request({
      method: "DELETE",
      url: `/api/users/${id}`,
      headers: adminHeaders,
      failOnStatusCode: false,
      log: false
    });
  }

  function registerUser(name) {
    return cy.request("POST", "/api/auth/register", {
      name,
      email: `crud-${Date.now()}-${Cypress._.random(10000, 99999)}@example.com`,
      password: "TestPassword123!"
    }).then(({ body }) => {
      const headers = {
        Authorization: `Bearer ${body.token}`
      };

      return cy.request({
        method: "GET",
        url: "/api/users/profile",
        headers
      }).then(({ body: profile }) => ({
        user: profile,
        headers
      }));
    });
  }

  before(() => {
    cy.task("createLocalTestAdmin", null, {
      log: false
    }).then(credentials => {
      return cy.request({
        method: "POST",
        url: "/api/auth/login",
        body: credentials,
        log: false
      });
    }).then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body.role).to.equal("admin");

      adminHeaders = {
        Authorization: `Bearer ${body.token}`
      };
    });

    registerUser("CRUD Test User A").then((result) => {
      userA = result.user;
      headersA = result.headers;
    });

    registerUser("CRUD Test User B").then((result) => {
      userB = result.user;
      headersB = result.headers;
    });
  });

  it("01 - Restricts user directory to administrators", () => {
    cy.request({
      url: "/api/users",
      headers: headersA,
      failOnStatusCode: false
    }).its("status").should("eq", 403);

    cy.request({
      url: "/api/users",
      headers: adminHeaders,
      log: false
    }).then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body).to.be.an("array");

      expect(
        body.some(u => u._id === userA._id)
      ).to.be.true;
    });
  });

  it("02 - Retrieves own profile", () => {
    cy.request({
      url: "/api/users/profile",
      headers: headersA
    }).then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body._id).to.equal(userA._id);
    });
  });

  it("03 - Retrieves user by ID", () => {
    cy.request({
      url: `/api/users/${userA._id}`,
      headers: headersA
    }).then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body._id).to.equal(userA._id);
    });
  });

  it("04 - Updates own profile", () => {
    const email =
      `updated-${Date.now()}-${Cypress._.random(1000, 9999)}@example.com`;

    cy.request({
      method: "PUT",
      url: "/api/users/profile",
      headers: headersA,
      body: {
        name: "Updated CRUD User",
        email
      }
    }).then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body.name).to.equal("Updated CRUD User");
      expect(body.email).to.equal(email);
    });
  });

  it("05 - Updates own profile by ID", () => {
    cy.request({
      method: "PUT",
      url: `/api/users/${userA._id}`,
      headers: headersA,
      body: {
        name: "Updated By ID"
      }
    }).then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body.name).to.equal("Updated By ID");
    });
  });

  it("06 - Rejects duplicate email addresses", () => {
    cy.request({
      method: "PUT",
      url: "/api/users/profile",
      headers: headersA,
      body: {
        email: userB.email
      },
      failOnStatusCode: false
    }).its("status").should("eq", 409);
  });

  it("07 - Rejects invalid email addresses", () => {
    cy.request({
      method: "PUT",
      url: "/api/users/profile",
      headers: headersA,
      body: {
        email: "invalid-email"
      },
      failOnStatusCode: false
    }).its("status").should("eq", 400);
  });

  it("08 - Rejects invalid user IDs", () => {
    cy.request({
      url: "/api/users/invalid-id",
      headers: headersA,
      failOnStatusCode: false
    }).its("status").should("eq", 400);
  });

  it("09 - Prevents unauthorized profile updates", () => {
    cy.request({
      method: "PUT",
      url: `/api/users/${userB._id}`,
      headers: headersA,
      body: {
        name: "Unauthorized Update"
      },
      failOnStatusCode: false
    }).its("status").should("eq", 403);
  });

  it("10 - Prevents privilege escalation", () => {
    cy.request({
      method: "PUT",
      url: "/api/users/profile",
      headers: headersA,
      body: {
        role: "admin"
      },
      failOnStatusCode: false
    }).its("status").should("eq", 403);
  });

  it("11 - Prevents unauthorized account deletion", () => {
    cy.request({
      method: "DELETE",
      url: `/api/users/${userB._id}`,
      headers: headersA,
      failOnStatusCode: false
    }).its("status").should("eq", 403);
  });

  it("12 - Never exposes user passwords", () => {
    cy.request({
      url: "/api/users",
      headers: adminHeaders,
      log: false
    }).then(({ body }) => {
      body.forEach(user => {
        expect(user).not.to.have.property("password");
      });
    });

    cy.request({
      url: "/api/users/profile",
      headers: headersA
    }).then(({ body }) => {
      expect(body).not.to.have.property("password");
    });
  });

  it("13 - Rejects unauthenticated requests", () => {
    cy.request({
      url: "/api/users",
      failOnStatusCode: false
    }).its("status").should("eq", 401);
  });

  it("14 - Prevents registration privilege escalation", () => {
    cy.request("POST", "/api/auth/register", {
      name: "Role Security Test",
      email: `role-test-${Date.now()}@example.com`,
      password: "TestPassword123!",
      role: "admin"
    }).then(({ status, body }) => {
      expect(status).to.equal(201);
      expect(body.role).to.equal("user");

      roleTestId = body._id;

      deleteTestUser(roleTestId)
        .its("status")
        .should("eq", 200);
    });
  });

  it("15 - Prevents deletion of users with tickets", () => {
    cy.request({
      method: "POST",
      url: "/api/tickets",
      headers: headersA,
      body: {
        title: "Account Deletion Security Test",
        description: "Testing ticket ownership protection",
        priority: "medium"
      }
    }).then(({ body }) => {
      const ticketId = body.ticket._id;

      protectedTicketId = ticketId;

      cy.request({
        method: "DELETE",
        url: `/api/users/${userA._id}`,
        headers: adminHeaders,
        log: false,
        failOnStatusCode: false
      }).its("status").should("eq", 409);

      cy.request({
        method: "DELETE",
        url: `/api/tickets/${ticketId}`,
        headers: headersA
      }).its("status").should("eq", 200);
    });
  });

  it("16 - Restricts account deletion to administrators", () => {
    cy.request({
      method: "DELETE",
      url: `/api/users/${userA._id}`,
      headers: headersA,
      failOnStatusCode: false
    }).its("status").should("eq", 403);

    deleteTestUser(userA._id)
      .its("status")
      .should("eq", 200);

    cy.request({
      url: `/api/users/${userA._id}`,
      headers: adminHeaders,
      failOnStatusCode: false,
      log: false
    }).its("status").should("eq", 404);
  });

  after(() => {
    if (protectedTicketId && headersA) {
      cy.request({
        method: "DELETE",
        url: `/api/tickets/${protectedTicketId}`,
        headers: headersA,
        failOnStatusCode: false,
        log: false
      });
    }

    if (adminHeaders) {
      for (const id of [
        userA?._id,
        userB?._id,
        roleTestId
      ].filter(Boolean)) {
        deleteTestUser(id).then(({ status }) => {
          if (![200, 404].includes(status)) {
            cy.log(`Test account cleanup returned ${status}`);
          }
        });
      }
    }

    cy.task("removeLocalTestAdmin", null, {
      log: false
    });
  });
});
