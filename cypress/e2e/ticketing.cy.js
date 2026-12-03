
describe("Status 200 - End-to-End Testing", () => {
  const password = "TestPassword123!";

  function newUser() {
    return {
      name: "Cypress Test User",
      email: `cypress-${Date.now()}-${Cypress._.random(1000, 9999)}@example.com`,
      password,
    };
  }

  function registerUser(user) {
    return cy.request("POST", "/api/auth/register", user);
  }

  function loginThroughUI(user) {
    cy.visit("/index.html");
    cy.get("#login-email").type(user.email);
    cy.get("#login-password").type(user.password);
    cy.get("#login-form button[type='submit']").click();
    cy.url().should("include", "dashboard.html");
  }

  it("01 - Verifies API health", () => {
    cy.request("/api/health").then((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.status).to.equal("OK");
    });
  });

  it("02 - Registers a new user through the UI", () => {
    const user = newUser();

    cy.visit("/index.html");
    cy.get("#tab-register").click();
    cy.get("#register-name").type(user.name);
    cy.get("#register-email").type(user.email);
    cy.get("#register-password").type(user.password);
    cy.get("#register-confirm").type(user.password);
    cy.get("#register-form button[type='submit']").click();

    cy.url().should("include", "dashboard.html");

    cy.window().then((win) => {
      expect(win.localStorage.getItem("token")).to.exist;
    });
  });

  it("03 - Signs in with valid credentials", () => {
    const user = newUser();

    registerUser(user).its("status").should("eq", 201);
    loginThroughUI(user);

    cy.get("#ticketForm").should("be.visible");
  });

  it("04 - Rejects invalid login credentials", () => {
    const user = newUser();

    registerUser(user);
    cy.visit("/index.html");

    cy.get("#login-email").type(user.email);
    cy.get("#login-password").type("WrongPassword123!");
    cy.get("#login-form button[type='submit']").click();

    cy.get("#form-alert")
      .should("be.visible")
      .and("contain.text", "Invalid email or password");
  });

  it("05 - Rejects unauthorized ticket access", () => {
    cy.request({
      method: "GET",
      url: "/api/tickets",
      failOnStatusCode: false,
    }).its("status").should("eq", 401);
  });

  it("06 - Creates and displays a ticket through the UI", () => {
    const user = newUser();

    registerUser(user);
    loginThroughUI(user);

    cy.intercept("POST", "/api/tickets").as("createTicket");

    cy.get("#title").type("Cypress Server Issue");
    cy.get("#priority").select("high");
    cy.get("#description").type("Automated ticket creation test");
    cy.get("#ticketForm button[type='submit']").click();

    cy.wait("@createTicket")
      .its("response.statusCode")
      .should("eq", 201);

    cy.get("#ticketList")
      .should("contain.text", "Cypress Server Issue");

    cy.screenshot("ticket-created");
  });

  it("07 - Verifies complete ticket CRUD operations", () => {
    const user = newUser();

    registerUser(user).then((auth) => {
      const headers = {
        Authorization: `Bearer ${auth.body.token}`,
      };

      cy.request({
        method: "POST",
        url: "/api/tickets",
        headers,
        body: {
          title: "CRUD Test Ticket",
          description: "Testing ticket lifecycle",
          priority: "high",
        },
      }).then((created) => {
        expect(created.status).to.equal(201);

        const ticketId = created.body.ticket._id;

        cy.request({
          method: "GET",
          url: `/api/tickets/${ticketId}`,
          headers,
        }).its("body.title").should("eq", "CRUD Test Ticket");

        cy.request({
          method: "PUT",
          url: `/api/tickets/${ticketId}`,
          headers,
          body: {
            title: "Updated Ticket",
            priority: "medium",
            status: "closed",
          },
        }).then((updated) => {
          expect(updated.status).to.equal(200);
          expect(updated.body.ticket.status).to.equal("closed");
          expect(updated.body.ticket.title).to.equal("Updated Ticket");
        });

        cy.request({
          method: "DELETE",
          url: `/api/tickets/${ticketId}`,
          headers,
        }).its("status").should("eq", 200);

        cy.request({
          method: "GET",
          url: `/api/tickets/${ticketId}`,
          headers,
          failOnStatusCode: false,
        }).its("status").should("eq", 404);
      });
    });
  });

  it("08 - Signs out successfully", () => {
    const user = newUser();

    registerUser(user);
    loginThroughUI(user);

    cy.contains("button", "Sign out").click();

    cy.url().should("include", "index.html");
    cy.get("#login-form").should("be.visible");

    cy.window().then((win) => {
      expect(win.localStorage.getItem("token")).to.be.null;
    });
  });
});
