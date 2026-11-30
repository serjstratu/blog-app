import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const HomePage = () => {
    useDocumentTitle('Home');
    return (
        <section>
            <h1>Latest articles</h1>
            <p>Welcome to Blog App.</p>
        </section>
    );
};

export default HomePage;
