it.only('api testing', () => {

    // Step 1: Log in through the API to get an authentication token.
    cy.request({
        url: 'https://conduit-api.bondaracademy.com/api/users/login',
        method: 'POST',
        body: {
            user: {
                email: 'stacibrooksfitness@gmail.com',
                password: 'Welcome12345'
            }
        }
    }).then(response => {

        // Verify login was successful.
        expect(response.status).to.equal(200)

        // Save the token so we can make authenticated requests.
        const accessToken = 'Token ' + response.body.user.token

        // Step 2: Create a new article.
        cy.request({
            url: 'https://conduit-api.bondaracademy.com/api/articles/',
            method: 'POST',
            headers: {
                Authorization: accessToken
            },
            body: {
                article: {
                    // IMPORTANT:
                    // The title must be unique or the API returns a 422 error.
                    title: `Test title ${Date.now()}`,
                    description: 'Some description',
                    body: 'This is a body',
                    tagList: []
                }
            }
        }).then(response => {

            // Verify the article was created.
            expect(response.status).to.equal(201)

            // Save the article title for later.
            const articleTitle = response.body.article.title

            // Step 3: Get all articles.
            cy.request({
                url: 'https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0',
                method: 'GET',
                headers: {
                    Authorization: accessToken
                }
            }).then(response => {

                // Verify the request succeeded.
                expect(response.status).to.equal(200)

                // Save the article's unique slug.
                const slugID = response.body.articles[0].slug

                // Step 4: Delete the article we just created.
                cy.request({
                    url: `https://conduit-api.bondaracademy.com/api/articles/${slugID}`,
                    method: 'DELETE',
                    headers: {
                        Authorization: accessToken
                    }
                }).then(response => {

                    // Verify the delete succeeded.
                    expect(response.status).to.equal(204)

                    // Step 5: Get the articles again.
                    cy.request({
                        url: 'https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0',
                        method: 'GET',
                        headers: {
                            Authorization: accessToken
                        }
                    }).then(response => {

                        // Verify the deleted article is no longer first in the list.
                        expect(response.status).to.equal(200)
                        expect(response.body.articles[0].title)
                            .to.not.equal(articleTitle)
                    })
                })
            })
        })
    })
})